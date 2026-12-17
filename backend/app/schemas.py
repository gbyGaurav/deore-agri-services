"""Pydantic schemas and strict validation for Deore Tractor APIs."""

from typing import Literal

from pydantic import BaseModel, Field

ALLOWED_SERVICES = Literal[
    "rotavator",
    "cultivator-tiller",
    "bed-making",
    "harrowing-wakhar",
    "ploughing-nangarani",
    "tractor-trolley",
]

ALLOWED_STATUSES = Literal[
    "new",
    "contacted",
    "pending_confirmation",
    "scheduled",
    "in_progress",
    "completed",
    "cancelled",
]


class InquiryCreateRequest(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=10, max_length=24)
    village: str = Field(..., min_length=2, max_length=120)
    service_id: ALLOWED_SERVICES
    area_or_duration: str | None = Field(default=None, max_length=80)
    preferred_date: str | None = Field(default=None, max_length=20)
    message: str | None = Field(default=None, max_length=1000)
    language: Literal["mr", "en"] = "mr"
    whatsapp_consent: bool = False
    website: str | None = Field(default=None, max_length=200)  # honeypot


class InquiryUpdateRequest(BaseModel):
    status: ALLOWED_STATUSES
    owner_notes: str | None = Field(default=None, max_length=1000)


class AdminLoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=64)
    password: str = Field(..., min_length=1, max_length=256)


class AssistantChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=800)
    session_id: str | None = Field(default=None, max_length=64, pattern=r"^[a-zA-Z0-9_-]*$")
    language: Literal["mr", "en", "hinglish"] | None = None


class AssistantChatResponse(BaseModel):
    session_id: str
    reply: str
    language: str
    sources: list[str] = Field(default_factory=list)
    ai_enabled: bool = False
    inquiry_saved: bool = False
    reference_code: str | None = None
