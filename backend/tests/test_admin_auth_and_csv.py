"""Tests for independent admin authentication, workflow updates, search/filter, and CSV export."""

import csv
import io
from pathlib import Path

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.security import hash_password, verify_password
from tests.conftest import KB_DIR


def _make_settings(tmp_path: Path, **overrides) -> Settings:
    defaults = {
        "admin_username": "bharat",
        "admin_password": "StrongClientPassword!99",
        "admin_session_secret": "client-signing-secret-12345",
        "database_url": f"sqlite:///{tmp_path / 'admin_test.db'}",
        "kb_docs_dir": str(KB_DIR),
        "admin_login_limit_per_5min": 5,
    }
    defaults.update(overrides)
    return Settings(**defaults)


def test_password_hashing_salted_pbkdf2() -> None:
    h1 = hash_password("Secret123!")
    h2 = hash_password("Secret123!")
    assert h1 != h2  # unique random salt
    assert verify_password("Secret123!", h1) is True
    assert verify_password("WrongPass!", h1) is False


def test_admin_auth_inquiry_workflow_and_csv(tmp_path: Path) -> None:
    app = create_app(_make_settings(tmp_path))
    with TestClient(app) as client:
        # Unauthenticated admin routes must reject
        assert client.get("/api/admin/overview").status_code == 401
        assert client.get("/api/admin/inquiries").status_code == 401
        assert client.get("/api/admin/inquiries/csv").status_code == 401

        # Create 2 inquiries
        client.post(
            "/api/inquiries",
            json={
                "customer_name": "Sunil Ahire",
                "phone": "9822011223",
                "village": "Khupkheda",
                "service_id": "ploughing-nangarani",
                "area_or_duration": "4 Acres",
                "language": "en",
                "whatsapp_consent": True,
            },
        )
        client.post(
            "/api/inquiries",
            json={
                "customer_name": "विजय सोनवणे",
                "phone": "9822044556",
                "village": "सटाणा परिसर",
                "service_id": "tractor-trolley",
                "language": "mr",
                "whatsapp_consent": False,
            },
        )

        # Wrong password rejected
        assert client.post("/api/admin/login", json={"username": "bharat", "password": "wrong"}).status_code == 401

        # Valid login returns signed bearer token
        r_login = client.post("/api/admin/login", json={"username": "bharat", "password": "StrongClientPassword!99"})
        assert r_login.status_code == 200
        token = r_login.json()["token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Overview
        ov = client.get("/api/admin/overview", headers=headers).json()
        assert ov["total_inquiries"] == 2
        assert ov["new_inquiries"] == 2
        assert ov["customers_count"] == 2
        assert ov["pending_followups"] == 1  # only consented inquiry created NotificationLog

        # Search filter
        r_search = client.get("/api/admin/inquiries?q=Khupkheda", headers=headers)
        assert len(r_search.json()["inquiries"]) == 1
        inq_id = r_search.json()["inquiries"][0]["id"]

        # Update status across follow-up workflow
        r_patch = client.patch(
            f"/api/admin/inquiries/{inq_id}",
            headers=headers,
            json={"status": "scheduled", "owner_notes": "Confirmed for Sunday morning"},
        )
        assert r_patch.status_code == 200
        assert r_patch.json()["status"] == "scheduled"

        # Status filter
        r_filt = client.get("/api/admin/inquiries?status=scheduled", headers=headers)
        assert len(r_filt.json()["inquiries"]) == 1

        # Manual WhatsApp link + mark sent
        r_wa = client.get(f"/api/admin/inquiries/{inq_id}/wa-link", headers=headers)
        assert r_wa.status_code == 200
        assert r_wa.json()["wa_url"].startswith("https://wa.me/919822011223")

        notifs = client.get("/api/admin/notifications", headers=headers).json()["notifications"]
        assert len(notifs) == 1
        assert client.post(f"/api/admin/notifications/{notifs[0]['id']}/mark-sent", headers=headers).json()["status"] == "sent"

        # CSV export
        r_csv = client.get("/api/admin/inquiries/csv", headers=headers)
        assert r_csv.status_code == 200
        rows = list(csv.reader(io.StringIO(r_csv.text)))
        assert rows[0][0] == "reference_code"
        assert any("Sunil Ahire" in row and "scheduled" in row for row in rows[1:])

        # Logout revokes token
        assert client.post("/api/admin/logout", headers=headers).status_code == 200
        assert client.get("/api/admin/overview", headers=headers).status_code == 401
