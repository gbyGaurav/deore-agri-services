"""SQLAlchemy ORM models, SQLite + Neon PostgreSQL engine setup, and safe initialization."""

from __future__ import annotations

import logging
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Generator
from urllib.parse import urlparse

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    create_engine,
    delete,
    text,
)
from sqlalchemy.engine import Engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, declarative_base, relationship, sessionmaker

logger = logging.getLogger(__name__)
Base = declarative_base()

SERVICE_LABELS = {
    "rotavator": {"mr": "रोटर (Rotavator)", "en": "Rotor / Rotavator Work"},
    "cultivator-tiller": {"mr": "टिलर (Tiller / Cultivator)", "en": "Tiller / Cultivator Work"},
    "bed-making": {"mr": "बेड पाडणे (Bed Shaping)", "en": "Bed Shaping"},
    "harrowing-wakhar": {"mr": "वखर (Wakhar / Harrowing)", "en": "Vakhar / Harrowing Work"},
    "ploughing-nangarani": {"mr": "नांगर (Nagar / Ploughing)", "en": "Nagar / Ploughing Work"},
    "tractor-trolley": {"mr": "कृषी ट्रॉली सेवा (Agricultural Trolley)", "en": "Agricultural Trolley Services"},
}


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class AdminUser(Base):
    """Independent owner/admin account with salted PBKDF2 password hash."""

    __tablename__ = "admin_users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, nullable=False, index=True)
    password_hash = Column(String(256), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)


class RevokedToken(Base):
    """Persisted SHA-256 hashes of logged-out admin tokens (survives Render sleep/restarts)."""

    __tablename__ = "revoked_tokens"

    id = Column(Integer, primary_key=True, index=True)
    token_hash = Column(String(64), unique=True, nullable=False, index=True)
    expires_at = Column(DateTime(timezone=True), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)


class Customer(Base):
    """Customer record deduplicated by normalized 10-digit mobile number."""

    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    phone = Column(String(24), unique=True, nullable=False, index=True)
    village = Column(String(120), nullable=False)
    whatsapp_consent = Column(Boolean, nullable=False, default=False)
    consent_recorded_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now)

    inquiries = relationship("ServiceInquiry", back_populates="customer")


class ServiceInquiry(Base):
    """Agricultural tractor service inquiry & follow-up status."""

    __tablename__ = "service_inquiries"

    id = Column(Integer, primary_key=True, index=True)
    reference_code = Column(String(20), unique=True, nullable=False, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    customer_name = Column(String(120), nullable=False)
    phone = Column(String(24), nullable=False, index=True)
    village = Column(String(120), nullable=False)
    service_id = Column(String(64), nullable=False, index=True)
    service_name = Column(String(160), nullable=False)
    area_or_duration = Column(String(80), nullable=True)
    preferred_date = Column(String(20), nullable=True)
    message = Column(Text, nullable=True)
    language = Column(String(16), nullable=False, default="mr")
    whatsapp_consent = Column(Boolean, nullable=False, default=False)
    consent_recorded_at = Column(DateTime(timezone=True), nullable=True)
    status = Column(String(32), nullable=False, default="new", index=True)
    owner_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now, index=True)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now)

    customer = relationship("Customer", back_populates="inquiries")
    notifications = relationship("NotificationLog", back_populates="inquiry")


class NotificationLog(Base):
    """Follow-up & notification tracking log (manual wa.me or optional Meta Cloud/SMTP)."""

    __tablename__ = "notification_logs"

    id = Column(Integer, primary_key=True, index=True)
    inquiry_id = Column(Integer, ForeignKey("service_inquiries.id"), nullable=False, index=True)
    channel = Column(String(32), nullable=False)
    recipient = Column(String(160), nullable=False)
    message_text = Column(Text, nullable=False)
    status = Column(String(24), nullable=False, default="ready", index=True)
    error_detail = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    sent_at = Column(DateTime(timezone=True), nullable=True)

    inquiry = relationship("ServiceInquiry", back_populates="notifications")


class ConversationMessage(Base):
    """Assistant conversation turns."""

    __tablename__ = "conversation_messages"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(64), nullable=False, index=True)
    role = Column(String(20), nullable=False)
    content = Column(Text, nullable=False)
    language = Column(String(16), nullable=False, default="mr")
    sources_json = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now, index=True)


class DailyUsage(Base):
    """Hard daily cap counter for assistant calls."""

    __tablename__ = "daily_usage"

    date_str = Column(String(10), primary_key=True)
    request_count = Column(Integer, nullable=False, default=0)


def is_sqlite_url(database_url: str) -> bool:
    return (database_url or "").strip().lower().startswith("sqlite:")


def normalize_database_url(database_url: str) -> str:
    """Normalize Neon/Render PostgreSQL URLs to SQLAlchemy psycopg3 driver while preserving SQLite."""
    url = (database_url or "").strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://") :]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://") :]
    return url


def create_db_engine(database_url: str) -> Engine:
    """Create SQLAlchemy engine configured safely for SQLite (local) or Neon PostgreSQL (prod)."""
    normalized = normalize_database_url(database_url)
    if is_sqlite_url(normalized):
        db_file = normalized.replace("sqlite:///", "", 1)
        if db_file and db_file != ":memory:":
            Path(db_file).parent.mkdir(parents=True, exist_ok=True)
        return create_engine(normalized, connect_args={"check_same_thread": False}, future=True)

    # PostgreSQL / Neon serverless compute configuration
    parsed = urlparse(normalized)
    host = (parsed.hostname or "").lower()
    query = (parsed.query or "").lower()
    connect_args: dict = {"connect_timeout": 10}
    if "sslmode=" not in query and host not in ("localhost", "127.0.0.1"):
        connect_args["sslmode"] = "require"

    return create_engine(
        normalized,
        connect_args=connect_args,
        pool_pre_ping=True,
        pool_size=3,
        max_overflow=2,
        pool_recycle=280,
        pool_timeout=15,
        future=True,
    )


def make_session_factory(engine: Engine) -> sessionmaker[Session]:
    return sessionmaker(autocommit=False, autoflush=False, bind=engine, class_=Session)


def init_db(engine: Engine, retries: int = 2) -> None:
    """Idempotently create missing tables without dropping or overwriting existing records."""
    for attempt in range(retries + 1):
        try:
            Base.metadata.create_all(bind=engine)
            return
        except OperationalError as exc:
            if attempt >= retries:
                raise
            logger.warning(
                "Database initialization waiting for compute wake-up",
                extra={"attempt": attempt + 1, "error_type": type(exc).__name__},
            )
            time.sleep(1.5)


def check_db_connection(engine: Engine) -> bool:
    """Verify database connectivity (handles Neon auto-wake on first query)."""
    for attempt in range(2):
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            return True
        except OperationalError:
            if attempt == 0:
                time.sleep(1.0)
                continue
            return False
    return False


def purge_expired_revoked_tokens(db: Session) -> int:
    result = db.execute(delete(RevokedToken).where(RevokedToken.expires_at < utc_now()))
    db.commit()
    return int(result.rowcount or 0)


def get_db_dependency(session_factory: sessionmaker[Session]):
    def _get_db() -> Generator[Session, None, None]:
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    return _get_db
