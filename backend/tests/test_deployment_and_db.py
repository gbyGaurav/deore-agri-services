"""Deployment, PostgreSQL dialect compatibility, inquiry persistence, and backup/restore tests."""

from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateTable

from app.config import Settings
from app.db import (
    Base,
    Customer,
    NotificationLog,
    ServiceInquiry,
    create_db_engine,
    make_session_factory,
    normalize_database_url,
)
from app.main import create_app
from scripts.db_backup import export_database, restore_database
from tests.conftest import KB_DIR


def _make_settings(tmp_path: Path, db_name: str = "deploy_test.db", **overrides) -> Settings:
    defaults = {
        "database_url": f"sqlite:///{tmp_path / db_name}",
        "kb_docs_dir": str(KB_DIR),
        "whatsapp_provider": "manual",
        "ai_assistant_enabled": False,
    }
    defaults.update(overrides)
    return Settings(**defaults)


def test_database_url_normalization_and_neon_ssl_config() -> None:
    assert normalize_database_url("postgres://user:pass@ep-demo.neon.tech/neondb") == (
        "postgresql+psycopg://user:pass@ep-demo.neon.tech/neondb"
    )
    assert normalize_database_url("postgresql://user:pass@ep-demo.neon.tech/neondb?sslmode=require") == (
        "postgresql+psycopg://user:pass@ep-demo.neon.tech/neondb?sslmode=require"
    )
    assert normalize_database_url("sqlite:///./data/deore_tractor.db") == "sqlite:///./data/deore_tractor.db"

    pg_engine = create_db_engine("postgresql://user:pass@ep-demo.neon.tech/neondb")
    try:
        assert pg_engine.dialect.name == "postgresql"
        assert pg_engine.pool._pre_ping is True
    finally:
        pg_engine.dispose()


def test_all_orm_tables_compile_under_postgresql_dialect() -> None:
    pg_dialect = postgresql.dialect()
    table_names = set(Base.metadata.tables.keys())
    assert {
        "customers",
        "service_inquiries",
        "notification_logs",
        "conversation_messages",
        "daily_usage",
    }.issubset(table_names)
    assert "admin_users" not in table_names
    assert "revoked_tokens" not in table_names

    for table in Base.metadata.sorted_tables:
        ddl = str(CreateTable(table).compile(dialect=pg_dialect))
        assert f"CREATE TABLE {table.name}" in ddl


def test_production_settings_disable_debug_docs_and_admin_routes(tmp_path: Path) -> None:
    prod_settings = _make_settings(tmp_path, environment="production", debug=True)
    assert prod_settings.debug is False

    app = create_app(prod_settings)
    with TestClient(app) as client:
        assert client.get("/docs").status_code == 404
        assert client.get("/redoc").status_code == 404
        assert client.get("/openapi.json").status_code == 404

        # Removed admin endpoints must not exist
        assert client.post("/api/admin/login", json={"username": "admin", "password": "x"}).status_code == 404
        assert client.post("/api/admin/logout").status_code == 404
        assert client.get("/api/admin/overview").status_code == 404
        assert client.get("/api/admin/inquiries").status_code == 404
        assert client.get("/api/admin/inquiries/csv").status_code == 404
        assert client.get("/api/admin/customers").status_code == 404
        assert client.get("/api/admin/notifications").status_code == 404

        # Public listing/export/mutation endpoints must not exist
        assert client.get("/api/inquiries").status_code in (404, 405)
        assert client.patch("/api/inquiries/1", json={"status": "completed"}).status_code in (404, 405)
        assert client.get("/api/customers").status_code == 404

        health = client.get("/api/health")
        assert health.status_code == 200
        body = health.json()
        assert body["status"] == "ok"
        assert body["database"] == "ok"
        assert body["database_backend"] == "sqlite"
        assert body["whatsapp_provider"] == "manual"
        assert body["ai_enabled"] is False
        assert body["kb_sources"] == 3


def test_backup_export_and_idempotent_restore_round_trip(tmp_path: Path) -> None:
    source_db = f"sqlite:///{tmp_path / 'source.db'}"
    target_db = f"sqlite:///{tmp_path / 'restored.db'}"
    backup_file = tmp_path / "backup.json"

    source_app = create_app(_make_settings(tmp_path, database_url=source_db))
    with TestClient(source_app) as client:
        res = client.post(
            "/api/inquiries",
            json={
                "customer_name": "संदीप जाधव",
                "phone": "9876543210",
                "village": "कुपखेडा",
                "service_id": "rotavator",
                "area_or_duration": "3 एकर",
                "preferred_date": "2026-12-20",
                "message": "रोटाव्हेटर कामासाठी माहिती हवी आहे.",
                "language": "mr",
                "whatsapp_consent": True,
                "website": "",
            },
        )
        assert res.status_code == 200
        ref_code = res.json()["reference_code"]

    exported = export_database(source_db, backup_file)
    assert exported == {"customers": 1, "inquiries": 1, "notifications": 1}
    assert backup_file.exists()

    restored_first = restore_database(target_db, backup_file)
    assert restored_first == {"customers": 1, "inquiries": 1, "notifications": 1}

    # Re-running restore must remain idempotent without duplicating records
    restored_second = restore_database(target_db, backup_file)
    assert restored_second == {"customers": 0, "inquiries": 0, "notifications": 0}

    verify_engine = create_db_engine(target_db)
    try:
        SessionLocal = make_session_factory(verify_engine)
        with SessionLocal() as db:
            rows = db.query(ServiceInquiry).all()
            assert len(rows) == 1
            assert rows[0].reference_code == ref_code
            assert rows[0].village == "कुपखेडा"
            assert db.query(Customer).count() == 1
            assert db.query(NotificationLog).count() == 1
    finally:
        verify_engine.dispose()
