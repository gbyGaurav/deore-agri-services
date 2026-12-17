"""Independent configuration for Deore Tractor & Agricultural Services backend."""

import secrets
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed application settings loaded from environment variables or backend/.env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    environment: Literal["development", "production"] = "development"
    debug: bool = False

    business_name_en: str = "Deore Tractor & Agricultural Services"
    business_name_mr: str = "देवरे ट्रॅक्टर व कृषी सेवा"
    owner_name_en: str = "Bharat Yashwant Deore"
    owner_name_mr: str = "भारत यशवंत देवरे"
    business_location_en: str = "Khupkheda, Baglan, Nashik, Maharashtra, India"
    business_location_mr: str = "खुपखेडा, बागलाण तालुका, नाशिक जिल्हा, महाराष्ट्र"
    business_phone: str = "+91 9850607813"
    whatsapp_number: str = "919850607813"
    operating_hours_en: str = "6:00 AM to 9:00 PM (Monday to Sunday)"
    operating_hours_mr: str = "सकाळी ६:०० ते रात्री ९:०० (सोमवार ते रविवार)"

    # Admin auth (ADMIN_PASSWORD is required)
    admin_username: str = "admin"
    admin_password: str = Field(..., description="Required admin password; refuses to start if unset.")
    admin_session_secret: str = Field(default="")
    admin_token_ttl_seconds: int = Field(default=8 * 3600, ge=300)
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Storage: SQLite locally; Neon PostgreSQL URL in production
    database_url: str = "sqlite:///./data/deore_tractor.db"
    kb_docs_dir: str = "./data/kb"

    # WhatsApp (manual default; meta_cloud disabled in zero-cost mode)
    whatsapp_provider: Literal["manual", "meta_cloud"] = "manual"
    meta_whatsapp_token: SecretStr | None = None
    meta_whatsapp_phone_number_id: str | None = None
    meta_whatsapp_api_version: str = "v21.0"
    meta_whatsapp_template_ack: str = "inquiry_acknowledgement"

    # Owner Email Alerts (disabled in zero-cost mode)
    owner_notify_email: str = ""
    smtp_host: str = ""
    smtp_port: int = Field(default=587, ge=1, le=65535)
    smtp_user: str = ""
    smtp_password: SecretStr | None = None

    # Offline Deterministic Inquiry Assistant (AI_ASSISTANT_ENABLED=false in zero-cost mode)
    ai_assistant_enabled: bool = False
    llm_provider: Literal["gemini", "offline"] = "gemini"
    gemini_api_key: SecretStr | None = None
    gemini_model: str = "gemini-2.5-flash-lite"

    # Rate Limits & Guardrails
    rate_limit_per_minute: int = Field(default=20, ge=1)
    admin_login_limit_per_5min: int = Field(default=10, ge=1)
    daily_ai_request_cap: int = Field(default=150, ge=1)
    max_message_length: int = Field(default=800, ge=50, le=3000)
    log_level: str = "INFO"

    @field_validator("admin_password")
    @classmethod
    def check_admin_password(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("ADMIN_PASSWORD must be configured and non-empty.")
        return value

    @model_validator(mode="after")
    def ensure_session_secret(self) -> "Settings":
        secret = (self.admin_session_secret or "").strip()
        if not secret:
            if self.environment == "production":
                raise ValueError(
                    "ADMIN_SESSION_SECRET must be explicitly configured when ENVIRONMENT=production."
                )
            secret = secrets.token_hex(32)
        self.admin_session_secret = secret
        if self.environment == "production":
            self.debug = False
        return self

    @property
    def allowed_origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    @property
    def kb_path(self) -> Path:
        return Path(self.kb_docs_dir)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


def clear_settings_cache() -> None:
    get_settings.cache_clear()
