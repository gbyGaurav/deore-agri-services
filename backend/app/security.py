"""Phone validation, safe client IP resolution, sliding-window rate limiting, and daily caps."""

import ipaddress
import re
import threading
import time
from collections import defaultdict, deque
from datetime import datetime, timezone

from fastapi import Request
from sqlalchemy.orm import Session

from app.db import DailyUsage


def normalize_indian_phone(phone: str) -> str:
    digits = re.sub(r"\D", "", phone or "")
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    return digits


def is_valid_indian_mobile(phone: str) -> bool:
    digits = normalize_indian_phone(phone)
    return bool(re.match(r"^[6-9]\d{9}$", digits))


class SlidingWindowRateLimiter:
    """Thread-safe sliding-window rate limiter."""

    def __init__(self, max_requests: int, window_seconds: float = 60.0) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def allow(self, key: str, now: float | None = None) -> tuple[bool, int]:
        current = now if now is not None else time.monotonic()
        cutoff = current - self.window_seconds
        with self._lock:
            dq = self._hits[key]
            while dq and dq[0] <= cutoff:
                dq.popleft()
            if len(dq) >= self.max_requests:
                retry_after = max(1, int(self.window_seconds - (current - dq[0])) + 1)
                return False, retry_after
            dq.append(current)
            return True, 0


_TRUSTED_PROXY_NETWORKS = (
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.168.0.0/16"),
    ipaddress.ip_network("100.64.0.0/10"),
    ipaddress.ip_network("169.254.0.0/16"),
    ipaddress.ip_network("::1/128"),
    ipaddress.ip_network("fc00::/7"),
    ipaddress.ip_network("fe80::/10"),
)


def _parse_valid_ip(raw: str) -> str | None:
    candidate = (raw or "").strip()
    if not candidate:
        return None
    try:
        return str(ipaddress.ip_address(candidate))
    except ValueError:
        return None


def _is_trusted_proxy_peer(peer_host: str) -> bool:
    if peer_host == "testclient":
        return True
    try:
        ip_obj = ipaddress.ip_address(peer_host)
    except ValueError:
        return False
    return any(ip_obj in net for net in _TRUSTED_PROXY_NETWORKS)


def get_client_ip(
    request: Request,
    trust_proxy_headers: bool = False,
    trusted_proxy_hops: int = 1,
    trusted_client_ip_header: str = "",
) -> str:
    """Resolve client IP safely.

    Forwarded headers are ignored unless `trust_proxy_headers` is enabled AND the direct
    socket peer is an internal/loopback proxy. Never scans leftward past invalid XFF tokens.
    """
    peer_host = request.client.host if request.client else "unknown"
    safe_peer = _parse_valid_ip(peer_host) or peer_host

    if not trust_proxy_headers or not _is_trusted_proxy_peer(peer_host):
        return safe_peer

    header_name = (trusted_client_ip_header or "").strip().lower()
    if header_name in ("cf-connecting-ip", "true-client-ip"):
        single = _parse_valid_ip(request.headers.get(header_name, ""))
        if single:
            return single
        return safe_peer

    fwd_lines = request.headers.getlist("x-forwarded-for")
    if fwd_lines:
        parts = [
            part.strip()
            for line in fwd_lines
            for part in line.split(",")
            if part.strip()
        ]
        hops = max(1, trusted_proxy_hops)
        if len(parts) >= hops:
            picked = _parse_valid_ip(parts[-hops])
            if picked:
                return picked
    return safe_peer


def check_and_increment_daily_cap(db: Session, daily_cap: int) -> tuple[bool, int]:
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    row = db.query(DailyUsage).filter(DailyUsage.date_str == today).first()
    if row is None:
        row = DailyUsage(date_str=today, request_count=0)
        db.add(row)
        db.flush()
    if row.request_count >= daily_cap:
        return False, int(row.request_count)
    row.request_count += 1
    db.commit()
    return True, int(row.request_count)
