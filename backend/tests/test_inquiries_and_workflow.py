"""Tests for inquiry submission, validation, duplicate prevention, spam guard, and rate limits."""

from pathlib import Path

from fastapi.testclient import TestClient

from app.config import Settings
from app.db import Customer, NotificationLog, ServiceInquiry
from app.main import create_app
from tests.conftest import KB_DIR


def _make_settings(tmp_path: Path, **overrides) -> Settings:
    defaults = {
        "admin_username": "owner",
        "admin_password": "TestOwnerPassword#1",
        "admin_session_secret": "test-session-signing-secret-xyz",
        "database_url": f"sqlite:///{tmp_path / 'deore_test.db'}",
        "kb_docs_dir": str(KB_DIR),
        "rate_limit_per_minute": 30,
        "ai_assistant_enabled": False,
    }
    defaults.update(overrides)
    return Settings(**defaults)


def test_health_and_business_info(tmp_path: Path) -> None:
    app = create_app(_make_settings(tmp_path))
    with TestClient(app) as client:
        r_h = client.get("/api/health")
        assert r_h.status_code == 200
        assert r_h.json()["status"] == "ok"
        assert r_h.json()["kb_sources"] == 3

        r_b = client.get("/api/business-info")
        assert r_b.status_code == 200
        data = r_b.json()
        assert "Khupkheda" in data["location_en"]
        assert "खुपखेडा" in data["location_mr"]
        assert len(data["services"]) == 6


def test_inquiry_persistence_duplicate_guard_and_validation(tmp_path: Path) -> None:
    app = create_app(_make_settings(tmp_path))
    with TestClient(app) as client:
        payload = {
            "customer_name": "रमेश पाटील",
            "phone": "+91 98765-43210",
            "village": "खुपखेडा",
            "service_id": "rotavator",
            "area_or_duration": "३ एकर",
            "preferred_date": "2026-12-20",
            "message": "कांदा लागवडीसाठी रोटर हवा आहे.",
            "language": "mr",
            "whatsapp_consent": True,
            "website": "",
        }
        r1 = client.post("/api/inquiries", json=payload)
        assert r1.status_code == 200
        b1 = r1.json()
        assert b1["ok"] is True
        assert b1["duplicate"] is False
        assert b1["reference_code"].startswith("DT-")
        assert "https://wa.me/919850607813" in b1["whatsapp_url"]

        # Duplicate within 5 minutes returns existing reference instead of creating new row
        r2 = client.post("/api/inquiries", json=payload)
        assert r2.status_code == 200
        b2 = r2.json()
        assert b2["duplicate"] is True
        assert b2["reference_code"] == b1["reference_code"]

        with app.state.session_factory() as db:
            assert db.query(ServiceInquiry).count() == 1
            assert db.query(Customer).count() == 1
            assert db.query(NotificationLog).count() == 1

        # Honeypot spam rejection
        spam = dict(payload, website="http://spam.example", service_id="bed-making")
        assert client.post("/api/inquiries", json=spam).status_code == 422

        # Invalid mobile rejection
        bad_phone = dict(payload, phone="12345", service_id="bed-making")
        assert client.post("/api/inquiries", json=bad_phone).status_code == 422

        # Invalid date rejection
        bad_date = dict(payload, preferred_date="20-12-2026", service_id="bed-making")
        assert client.post("/api/inquiries", json=bad_date).status_code == 422


def test_inquiry_rate_limiting(tmp_path: Path) -> None:
    app = create_app(_make_settings(tmp_path, rate_limit_per_minute=2))
    with TestClient(app) as client:
        for idx, svc in enumerate(("rotavator", "cultivator-tiller", "bed-making")):
            r = client.post(
                "/api/inquiries",
                json={
                    "customer_name": f"Farmer {idx}",
                    "phone": f"987650000{idx}",
                    "village": "Khupkheda",
                    "service_id": svc,
                    "language": "en",
                    "whatsapp_consent": False,
                },
            )
            if idx < 2:
                assert r.status_code == 200
            else:
                assert r.status_code == 429
