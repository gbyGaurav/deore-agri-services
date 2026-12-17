"""Deployment, PostgreSQL dialect compatibility, token revocation, and backup/restore tests."""

from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateTable

from app.config import Settings
from app.db import (
    Base,
    create_db_engine,
    normalize_database_url,
)
from app.main import create_app
from scripts.db_backup import export_database, restore_database
from tests.conftest import KB_DIR


def _make_settings(tmp_path: Path, db_name: str = "deploy_test.db", **overrides) -> Settings:
    defaults = {
        "admin_username": "bharat",
        "admin_password": "StrongClientPassword!99",
        "admin_session_secret": "client-signing-secret-12345",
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

    # Remote Postgres URL without sslmode automatically enforces sslmode=require + safe pooling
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
        "admin_users",
        "revoked_tokens",
        "customers",
        "service_inquiries",
        "notification_logs",
        "conversation_messages",
        "daily_usage",
    }.issubset(table_names)

    for table in Base.metadata.sorted_tables:
        ddl = str(CreateTable(table).compile(dialect=pg_dialect))
        assert f"CREATE TABLE {table.name}" in ddl


def test_production_settings_enforce_secret_and_disable_debug_docs(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="ADMIN_SESSION_SECRET"):
        Settings(
            environment="production",
            admin_password="StrongClientPassword!99",
            admin_session_secret="",
            database_url=f"sqlite:///{tmp_path / 'prod.db'}",
            kb_docs_dir=str(KB_DIR),
        )

    prod_settings = _make_settings(tmp_path, environment="production", debug=True)
    assert prod_settings.debug is False

    app = create_app(prod_settings)
    with TestClient(app) as client:
        assert client.get("/docs").status_code == 404
        assert client.get("/redoc").status_code == 404
        assert client.get("/openapi.json").status_code == 404

        health = client.get("/api/health")
        assert health.status_code == 200
        body = health.json()
        assert body["status"] == "ok"
        assert body["database"] == "ok"
        assert body["database_backend"] == "sqlite"
        assert body["whatsapp_provider"] == "manual"
        assert body["ai_enabled"] is False
        assert body["kb_sources"] == 3


def test_revoked_token_persists_across_app_restart(tmp_path: Path) -> None:
    settings = _make_settings(tmp_path, db_name="restart_revocation.db")

    app_before_restart = create_app(settings)
    with TestClient(app_before_restart) as client:
        login = client.post(
            "/api/admin/login",
            json={"username": "bharat", "password": "StrongClientPassword!99"},
        )
        assert login.status_code == 200
        token = login.json()["token"]
        headers = {"Authorization": f"Bearer {token}"}

        assert client.get("/api/admin/overview", headers=headers).status_code == 200
        assert client.post("/api/admin/logout", headers=headers).status_code == 200

    # Simulate Render Free cold restart with a fresh FastAPI instance on the same DB
    app_after_restart = create_app(settings)
    with TestClient(app_after_restart) as client:
        rejected = client.get("/api/admin/overview", headers={"Authorization": f"Bearer {token}"})
        assert rejected.status_code == 401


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
                "village": "खुपखेडा",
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

    target_app = create_app(_make_settings(tmp_path, database_url=target_db))
    with TestClient(target_app) as client:
        token = client.post(
            "/api/admin/login",
            json={"username": "bharat", "password": "StrongClientPassword!99"},
        ).json()["token"]
        listing = client.get("/api/admin/inquiries", headers={"Authorization": f"Bearer {token}"})
        assert listing.status_code == 200
        rows = listing.json()["inquiries"]
        assert len(rows) == 1
        assert rows[0]["reference_code"] == ref_code
        assert rows[0]["village"] == "खुपखेडा"
