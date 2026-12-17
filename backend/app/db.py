"""SQLAlchemy ORM models, engine factory, and admin seeding for Deore Tractor."""

from datetime import datetime, timezone
from pathlib import Path
from typing import Generator

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    create_engine,
)
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, declarative_base, relationship, sessionmaker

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
    channel = Column(String(32), nullable=False)  # whatsapp_manual | whatsapp_meta_cloud | email_smtp
    recipient = Column(String(160), nullable=False)
    message_text = Column(Text, nullable=False)
    status = Column(String(24), nullable=False, default="ready", index=True)  # pending | ready | sent | failed | skipped
    error_detail = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    sent_at = Column(DateTime(timezone=True), nullable=True)

    inquiry = relationship("ServiceInquiry", back_populates="notifications")


class ConversationMessage(Base):
    """AI Inquiry Assistant conversation turns (no sensitive PII stored unnecessarily)."""

    __tablename__ = "conversation_messages"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(64), nullable=False, index=True)
    role = Column(String(20), nullable=False)
    content = Column(Text, nullable=False)
    language = Column(String(16), nullable=False, default="mr")
    sources_json = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now, index=True)


class DailyUsage(Base):
    """Hard daily cap counter for optional AI assistant calls."""

    __tablename__ = "daily_usage"

    date_str = Column(String(10), primary_key=True)
    request_count = Column(Integer, nullable=False, default=0)


def create_db_engine(database_url: str) -> Engine:
    connect_args: dict = {}
    if database_url.startswith("sqlite:///"):
        db_file = database_url.replace("sqlite:///", "", 1)
        if db_file and db_file != ":memory:":
            Path(db_file).parent.mkdir(parents=True, exist_ok=True)
        connect_args = {"check_same_thread": False}
    return create_engine(database_url, connect_args=connect_args, future=True)


def make_session_factory(engine: Engine) -> sessionmaker[Session]:
    return sessionmaker(autocommit=False, autoflush=False, bind=engine, class_=Session)


def init_db(engine: Engine) -> None:
    Base.metadata.create_all(bind=engine)


def get_db_dependency(session_factory: sessionmaker[Session]):
    def _get_db() -> Generator[Session, None, None]:
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    return _get_db
