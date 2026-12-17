"""Password hashing, signed session tokens, DB-backed revocation, and rate limiting."""

import base64
import hashlib
import hmac
import json
import os
import re
import threading
import time
from collections import defaultdict, deque
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.db import AdminUser, DailyUsage, RevokedToken

PBKDF2_ITERATIONS = 200_000


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITERATIONS)
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${salt.hex()}${dk.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algo, iter_str, salt_hex, hash_hex = stored_hash.split("$", 3)
        if algo != "pbkdf2_sha256":
            return False
        iterations = int(iter_str)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
    except (ValueError, AttributeError):
        return False

    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)
    return hmac.compare_digest(dk, expected)


def seed_or_sync_admin_user(db: Session, username: str, password: str) -> None:
    """Idempotently ensure configured admin user exists and matches ADMIN_PASSWORD."""
    user = db.query(AdminUser).filter(AdminUser.username == username).first()
    if user is None:
        db.add(AdminUser(username=username, password_hash=hash_password(password)))
        db.commit()
    elif not verify_password(password, user.password_hash):
        user.password_hash = hash_password(password)
        db.commit()


def hash_token(token: str) -> str:
    return hashlib.sha256((token or "").encode("utf-8")).hexdigest()


def create_session_token(username: str, secret: str, ttl_seconds: int) -> str:
    payload = {
        "sub": username,
        "exp": int(time.time()) + ttl_seconds,
        "nonce": os.urandom(8).hex(),
    }
    raw = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    b64 = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    sig = hmac.new(secret.encode("utf-8"), b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def decode_and_verify_token_payload(token: str, secret: str) -> dict | None:
    if not token or "." not in token:
        return None
    b64, sig = token.split(".", 1)
    expected_sig = hmac.new(secret.encode("utf-8"), b64.encode("ascii"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected_sig):
        return None

    padded = b64 + "=" * (-len(b64) % 4)
    try:
        payload = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
    except Exception:
        return None
    if int(payload.get("exp", 0)) < int(time.time()):
        return None
    return payload


def revoke_session_token(db: Session, token: str, secret: str, memory_revoked: set[str]) -> None:
    t_hash = hash_token(token)
    memory_revoked.add(t_hash)
    payload = decode_and_verify_token_payload(token, secret)
    exp_ts = int(payload["exp"]) if payload and payload.get("exp") else int(time.time()) + 3600
    exp_dt = datetime.fromtimestamp(exp_ts, tz=timezone.utc)
    exists = db.query(RevokedToken.id).filter(RevokedToken.token_hash == t_hash).first()
    if not exists:
        db.add(RevokedToken(token_hash=t_hash, expires_at=exp_dt))
        db.commit()


def verify_session_token(
    token: str,
    secret: str,
    revoked_tokens: set[str] | None = None,
    db: Session | None = None,
) -> str | None:
    payload = decode_and_verify_token_payload(token, secret)
    if not payload:
        return None
    t_hash = hash_token(token)
    if revoked_tokens and (t_hash in revoked_tokens or token in revoked_tokens):
        return None
    if db is not None:
        if db.query(RevokedToken.id).filter(RevokedToken.token_hash == t_hash).first():
            if revoked_tokens is not None:
                revoked_tokens.add(t_hash)
            return None
    return str(payload.get("sub") or "") or None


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
