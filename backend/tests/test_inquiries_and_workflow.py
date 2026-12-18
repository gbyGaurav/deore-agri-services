"""Tests for inquiry submission, validation, duplicate prevention, spam guard, and rate limits."""

from pathlib import Path

from fastapi.testclient import TestClient
from starlette.requests import Request

from app.config import Settings
from app.db import Customer, NotificationLog, ServiceInquiry
from app.main import create_app
from app.security import get_client_ip
from tests.conftest import KB_DIR


def _make_settings(tmp_path: Path, **overrides) -> Settings:
    defaults = {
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
        assert "Kupkheda" in data["location_en"]
        assert "कुपखेडा" in data["location_mr"]
        assert len(data["services"]) == 6


def test_inquiry_persistence_duplicate_guard_and_validation(tmp_path: Path) -> None:
    app = create_app(_make_settings(tmp_path))
    with TestClient(app) as client:
        payload = {
            "customer_name": "रमेश पाटील",
            "phone": "+91 98765-43210",
            "village": "कुपखेडा",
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
        assert set(b1.keys()) == {"ok", "duplicate", "reference_code", "message", "whatsapp_url"}

        # Duplicate within 5 minutes returns existing reference instead of creating new row
        r2 = client.post("/api/inquiries", json=payload)
        assert r2.status_code == 200
        b2 = r2.json()
        assert b2["duplicate"] is True
        assert b2["reference_code"] == b1["reference_code"]
        assert set(b2.keys()) == {"ok", "duplicate", "reference_code", "message", "whatsapp_url"}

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
                    "village": "Kupkheda",
                    "service_id": svc,
                    "language": "en",
                    "whatsapp_consent": False,
                },
            )
            if idx < 2:
                assert r.status_code == 200
            else:
                assert r.status_code == 429


def test_client_request_id_idempotency_across_retries(tmp_path: Path) -> None:
    app = create_app(_make_settings(tmp_path))
    with TestClient(app) as client:
        req_id = "req_retry_idempotent_123"
        payload = {
            "customer_name": "संदीप देवरे",
            "phone": "9811122233",
            "village": "कुपखेडा",
            "service_id": "cultivator-tiller",
            "area_or_duration": "२ एकर",
            "language": "mr",
            "whatsapp_consent": True,
            "client_request_id": req_id,
        }
        r1 = client.post("/api/inquiries", json=payload)
        assert r1.status_code == 200
        d1 = r1.json()
        assert d1["duplicate"] is False

        # Simulate retry with exact same client_request_id
        r2 = client.post("/api/inquiries", json=payload)
        assert r2.status_code == 200
        d2 = r2.json()
        assert d2["duplicate"] is True
        assert d2["reference_code"] == d1["reference_code"]

        with app.state.session_factory() as db:
            assert db.query(ServiceInquiry).count() == 1


def test_rate_limit_blocks_spoofed_x_forwarded_for(tmp_path: Path) -> None:
    # 1. Safe default (trust_proxy_headers=False): X-Forwarded-For, CF-Connecting-IP, True-Client-IP are ignored
    app_direct = create_app(_make_settings(tmp_path / "direct", rate_limit_per_minute=2, trust_proxy_headers=False))
    with TestClient(app_direct) as client:
        for idx in range(3):
            r = client.post(
                "/api/inquiries",
                headers={
                    "X-Forwarded-For": f"10.0.0.{idx + 1}",
                    "CF-Connecting-IP": f"198.51.100.{idx + 1}",
                    "True-Client-IP": f"203.0.113.{idx + 1}",
                },
                json={
                    "customer_name": f"Direct Farmer {idx}",
                    "phone": f"987651110{idx}",
                    "village": "Kupkheda",
                    "service_id": "rotavator",
                    "language": "en",
                },
            )
            assert r.status_code == (200 if idx < 2 else 429)

    # 2. Trusted 3-hop Render-style chain (<spoofed>, <client>, <cf_edge>, <render_lb>): hops=3 extracts <client>
    app_proxy = create_app(
        _make_settings(tmp_path / "proxy", rate_limit_per_minute=2, trust_proxy_headers=True, trusted_proxy_hops=3)
    )
    with TestClient(app_proxy) as client:
        for idx in range(3):
            r = client.post(
                "/api/inquiries",
                headers={
                    # Attacker prepends varying spoofed IPs on left, while proxy chain holds real client at [-3]
                    "X-Forwarded-For": f"203.0.113.{idx + 1}, 81.97.145.24, 172.71.195.123, 10.226.90.65",
                },
                json={
                    "customer_name": f"Proxy Farmer {idx}",
                    "phone": f"987652220{idx}",
                    "village": "Kupkheda",
                    "service_id": "bed-making",
                    "language": "en",
                },
            )
            assert r.status_code == (200 if idx < 2 else 429)

        # Genuine different visitor IP at [-3] is tracked independently
        r_other = client.post(
            "/api/inquiries",
            headers={"X-Forwarded-For": "81.97.145.99, 172.71.195.123, 10.226.90.65"},
            json={
                "customer_name": "Other Valid User",
                "phone": "9876533300",
                "village": "Kupkheda",
                "service_id": "bed-making",
                "language": "en",
            },
        )
        assert r_other.status_code == 200


def _make_raw_request(
    peer_host: str,
    headers: dict[str, str] | list[tuple[str, str]] | None = None,
) -> Request:
    items = headers.items() if isinstance(headers, dict) else (headers or [])
    raw_headers = [(k.lower().encode("latin-1"), v.encode("latin-1")) for k, v in items]
    scope = {
        "type": "http",
        "method": "GET",
        "path": "/api/health",
        "headers": raw_headers,
        "client": (peer_host, 12345),
    }
    return Request(scope)


def test_get_client_ip_spoofing_multiproxy_invalid_and_direct_peers() -> None:
    # Direct public peer without headers -> returns socket peer IP
    direct_req = _make_raw_request("93.184.216.34")
    assert get_client_ip(direct_req, trust_proxy_headers=False) == "93.184.216.34"
    assert get_client_ip(direct_req, trust_proxy_headers=True, trusted_proxy_hops=1) == "93.184.216.34"

    # Direct public peer attempting to spoof headers -> ignored even if trust_proxy_headers=True
    direct_spoof = _make_raw_request(
        "93.184.216.34",
        {
            "X-Forwarded-For": "1.1.1.1, 2.2.2.2, 3.3.3.3",
            "CF-Connecting-IP": "4.4.4.4",
            "True-Client-IP": "5.5.5.5",
        },
    )
    assert get_client_ip(direct_spoof, trust_proxy_headers=True, trusted_proxy_hops=1) == "93.184.216.34"
    assert (
        get_client_ip(
            direct_spoof,
            trust_proxy_headers=True,
            trusted_proxy_hops=3,
            trusted_client_ip_header="cf-connecting-ip",
        )
        == "93.184.216.34"
    )

    # Multi-proxy private Render LB peer: demonstrate why hops=1 returns proxy IP while hops=3 extracts visitor
    render_chain = _make_raw_request(
        "10.226.90.65",
        {
            "X-Forwarded-For": "198.51.100.1, 81.97.145.24, 172.71.195.123, 10.226.90.65",
            "CF-Connecting-IP": "81.97.145.24",
            "True-Client-IP": "81.97.145.24",
        },
    )
    assert get_client_ip(render_chain, trust_proxy_headers=False) == "10.226.90.65"
    assert get_client_ip(render_chain, trust_proxy_headers=True, trusted_proxy_hops=1) == "10.226.90.65"
    assert get_client_ip(render_chain, trust_proxy_headers=True, trusted_proxy_hops=2) == "172.71.195.123"
    assert get_client_ip(render_chain, trust_proxy_headers=True, trusted_proxy_hops=3) == "81.97.145.24"
    assert (
        get_client_ip(
            render_chain,
            trust_proxy_headers=True,
            trusted_client_ip_header="cf-connecting-ip",
        )
        == "81.97.145.24"
    )

    # Invalid IP token at target hop or too-short header -> never scans leftward to spoofed IP; falls back to peer
    invalid_xff = _make_raw_request(
        "10.226.90.65",
        {"X-Forwarded-For": "1.2.3.4, not-an-ip, 10.226.90.65"},
    )
    assert get_client_ip(invalid_xff, trust_proxy_headers=True, trusted_proxy_hops=2) == "10.226.90.65"

    short_xff = _make_raw_request("10.226.90.65", {"X-Forwarded-For": "1.2.3.4"})
    assert get_client_ip(short_xff, trust_proxy_headers=True, trusted_proxy_hops=3) == "10.226.90.65"

    invalid_cf = _make_raw_request("10.226.90.65", {"CF-Connecting-IP": "spoofed-garbage"})
    assert (
        get_client_ip(invalid_cf, trust_proxy_headers=True, trusted_client_ip_header="cf-connecting-ip")
        == "10.226.90.65"
    )

    # Multiple separate X-Forwarded-For header lines (spoofed first header + proxy-appended second header)
    multi_xff = _make_raw_request(
        "10.226.90.65",
        [
            ("X-Forwarded-For", "198.51.100.1"),
            ("X-Forwarded-For", "81.97.145.24, 172.71.195.123, 10.226.90.65"),
        ],
    )
    assert get_client_ip(multi_xff, trust_proxy_headers=False) == "10.226.90.65"
    assert get_client_ip(multi_xff, trust_proxy_headers=True, trusted_proxy_hops=3) == "81.97.145.24"

    # Malformed token in second XFF line -> fails closed to socket peer without falling back to first line
    multi_xff_invalid = _make_raw_request(
        "10.226.90.65",
        [
            ("X-Forwarded-For", "1.2.3.4"),
            ("X-Forwarded-For", "not-an-ip, 10.226.90.65"),
        ],
    )
    assert get_client_ip(multi_xff_invalid, trust_proxy_headers=True, trusted_proxy_hops=2) == "10.226.90.65"

    # Multiple XFF lines from direct public peer -> completely ignored
    multi_xff_direct = _make_raw_request(
        "93.184.216.34",
        [
            ("X-Forwarded-For", "1.2.3.4"),
            ("X-Forwarded-For", "5.6.7.8"),
        ],
    )
    assert get_client_ip(multi_xff_direct, trust_proxy_headers=True, trusted_proxy_hops=1) == "93.184.216.34"
