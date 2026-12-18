"""Public endpoints: health, business info, inquiry submission, and assistant chat."""

from __future__ import annotations

import logging
import re
import secrets
import time
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from app.db import SERVICE_LABELS, Customer, ServiceInquiry, check_db_connection, is_sqlite_url, utc_now
from app.notifications import (
    build_owner_inquiry_wa_message,
    build_wa_me_url,
    create_followup_notification_record,
)
from app.schemas import AssistantChatRequest, AssistantChatResponse, InquiryCreateRequest
from app.security import (
    check_and_increment_daily_cap,
    get_client_ip,
    is_valid_indian_mobile,
    normalize_indian_phone,
)

logger = logging.getLogger(__name__)
URL_RE = re.compile(r"(https?://|www\.)", re.IGNORECASE)


def _generate_ref_code(db: Session) -> str:
    for _ in range(10):
        code = f"DT-{10000 + secrets.randbelow(90000)}"
        if not db.query(ServiceInquiry.id).filter(ServiceInquiry.reference_code == code).first():
            return code
    return f"DT-{secrets.token_hex(3).upper()}"


def build_public_router(get_db) -> APIRouter:
    router = APIRouter(prefix="/api", tags=["public"])

    @router.get("/health")
    def health_check(request: Request):
        settings = request.app.state.settings
        kb = request.app.state.kb
        db_ok = check_db_connection(request.app.state.engine)
        payload = {
            "status": "ok" if db_ok else "degraded",
            "database": "ok" if db_ok else "unavailable",
            "database_backend": "sqlite" if is_sqlite_url(settings.database_url) else "postgresql",
            "business": settings.business_name_en,
            "location": settings.business_location_en,
            "ai_enabled": settings.ai_assistant_enabled,
            "whatsapp_provider": settings.whatsapp_provider,
            "kb_sources": len(kb.list_sources()),
        }
        if not db_ok:
            raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=payload)
        return payload

    @router.get("/business-info")
    def business_info(request: Request):
        s = request.app.state.settings
        return {
            "business_name_en": s.business_name_en,
            "business_name_mr": s.business_name_mr,
            "owner_name_en": s.owner_name_en,
            "owner_name_mr": s.owner_name_mr,
            "location_en": s.business_location_en,
            "location_mr": s.business_location_mr,
            "phone": s.business_phone,
            "whatsapp_number": s.whatsapp_number,
            "operating_hours_en": s.operating_hours_en,
            "operating_hours_mr": s.operating_hours_mr,
            "services": [{"id": sid, **labels} for sid, labels in SERVICE_LABELS.items()],
        }

    @router.post("/inquiries")
    def create_inquiry(
        payload: InquiryCreateRequest,
        request: Request,
        db: Session = Depends(get_db),
    ):
        if payload.website and payload.website.strip():
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid submission.")

        settings = request.app.state.settings
        rate_limiter = request.app.state.rate_limiter
        client_ip = get_client_ip(
            request,
            settings.trust_proxy_headers,
            settings.trusted_proxy_hops,
            settings.trusted_client_ip_header,
        )
        allowed, retry_after = rate_limiter.allow(f"inq:{client_ip}")
        if not allowed:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many submissions. Please wait {retry_after} seconds.",
                headers={"Retry-After": str(retry_after)},
            )

        clean_name = payload.customer_name.strip()
        clean_village = payload.village.strip()
        if len(clean_name) < 2 or len(clean_village) < 2:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Valid name and village are required.",
            )

        if not is_valid_indian_mobile(payload.phone):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Please enter a valid 10-digit Indian mobile number.",
            )
        norm_phone = normalize_indian_phone(payload.phone)

        clean_date = (payload.preferred_date or "").strip() or None
        if clean_date:
            try:
                datetime.strptime(clean_date, "%Y-%m-%d")
            except ValueError as exc:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail="Preferred date must be in YYYY-MM-DD format.",
                ) from exc

        clean_message = (payload.message or "").strip() or None
        if clean_message and (len(URL_RE.findall(clean_message)) >= 3 or "<script" in clean_message.lower()):
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Message failed spam check.")

        clean_req_id = (payload.client_request_id or "").strip() or None
        recent_cutoff = utc_now() - timedelta(minutes=5)

        for attempt in range(2):
            try:
                if clean_req_id:
                    existing_by_req = (
                        db.query(ServiceInquiry)
                        .filter(ServiceInquiry.client_request_id == clean_req_id)
                        .first()
                    )
                    if existing_by_req is not None:
                        wa_text = build_owner_inquiry_wa_message(existing_by_req, settings)
                        return {
                            "ok": True,
                            "duplicate": True,
                            "reference_code": existing_by_req.reference_code,
                            "message": "Duplicate inquiry prevented; returning existing submission reference.",
                            "whatsapp_url": build_wa_me_url(settings.whatsapp_number, wa_text),
                        }

                existing_recent = (
                    db.query(ServiceInquiry)
                    .filter(
                        ServiceInquiry.phone == norm_phone,
                        ServiceInquiry.service_id == payload.service_id,
                        ServiceInquiry.village == clean_village,
                        ServiceInquiry.created_at >= recent_cutoff,
                    )
                    .order_by(ServiceInquiry.id.desc())
                    .first()
                )
                if existing_recent is not None:
                    wa_text = build_owner_inquiry_wa_message(existing_recent, settings)
                    return {
                        "ok": True,
                        "duplicate": True,
                        "reference_code": existing_recent.reference_code,
                        "message": "Duplicate inquiry prevented; returning recent submission reference.",
                        "whatsapp_url": build_wa_me_url(settings.whatsapp_number, wa_text),
                    }

                now = utc_now()
                customer = db.query(Customer).filter(Customer.phone == norm_phone).first()
                if customer is None:
                    customer = Customer(
                        name=clean_name,
                        phone=norm_phone,
                        village=clean_village,
                        whatsapp_consent=bool(payload.whatsapp_consent),
                        consent_recorded_at=now if payload.whatsapp_consent else None,
                    )
                    db.add(customer)
                    db.flush()
                else:
                    customer.name = clean_name
                    customer.village = clean_village
                    if payload.whatsapp_consent:
                        customer.whatsapp_consent = True
                        customer.consent_recorded_at = now

                service_label = SERVICE_LABELS[payload.service_id][payload.language]
                ref_code = _generate_ref_code(db)
                inquiry = ServiceInquiry(
                    reference_code=ref_code,
                    client_request_id=clean_req_id,
                    customer_id=customer.id,
                    customer_name=clean_name,
                    phone=norm_phone,
                    village=clean_village,
                    service_id=payload.service_id,
                    service_name=service_label,
                    area_or_duration=(payload.area_or_duration or "").strip() or None,
                    preferred_date=clean_date,
                    message=clean_message,
                    language=payload.language,
                    whatsapp_consent=bool(payload.whatsapp_consent),
                    consent_recorded_at=now if payload.whatsapp_consent else None,
                    status="new",
                )
                db.add(inquiry)
                db.commit()
                db.refresh(inquiry)

                create_followup_notification_record(db, inquiry, settings)

                wa_text = build_owner_inquiry_wa_message(inquiry, settings)
                return {
                    "ok": True,
                    "duplicate": False,
                    "reference_code": inquiry.reference_code,
                    "message": "Inquiry saved successfully.",
                    "whatsapp_url": build_wa_me_url(settings.whatsapp_number, wa_text),
                }
            except IntegrityError:
                db.rollback()
                if clean_req_id:
                    existing_by_req = (
                        db.query(ServiceInquiry)
                        .filter(ServiceInquiry.client_request_id == clean_req_id)
                        .first()
                    )
                    if existing_by_req is not None:
                        wa_text = build_owner_inquiry_wa_message(existing_by_req, settings)
                        return {
                            "ok": True,
                            "duplicate": True,
                            "reference_code": existing_by_req.reference_code,
                            "message": "Duplicate inquiry prevented; returning existing submission reference.",
                            "whatsapp_url": build_wa_me_url(settings.whatsapp_number, wa_text),
                        }
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Could not save inquiry due to a conflicting record. Please retry.",
                )
            except OperationalError as exc:
                db.rollback()
                if attempt == 0:
                    logger.warning("Transient DB operational error on inquiry; retrying", extra={"error_type": type(exc).__name__})
                    time.sleep(1.0)
                    continue
                logger.error("Database unavailable during inquiry submission", extra={"error_type": type(exc).__name__})
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Database is temporarily unavailable. Please try again in a few seconds or contact us directly.",
                ) from exc

    @router.post("/assistant/chat", response_model=AssistantChatResponse)
    async def assistant_chat(
        payload: AssistantChatRequest,
        request: Request,
        db: Session = Depends(get_db),
    ):
        settings = request.app.state.settings
        rate_limiter = request.app.state.rate_limiter
        assistant = request.app.state.assistant

        cleaned = payload.message.strip()
        if not cleaned:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Message cannot be empty.")
        if len(cleaned) > settings.max_message_length:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Message too long.")

        client_ip = get_client_ip(
            request,
            settings.trust_proxy_headers,
            settings.trusted_proxy_hops,
            settings.trusted_client_ip_header,
        )
        allowed, retry_after = rate_limiter.allow(f"ai:{client_ip}")
        if not allowed:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many requests. Please wait {retry_after}s.",
                headers={"Retry-After": str(retry_after)},
            )

        try:
            under_cap, _count = check_and_increment_daily_cap(db, settings.daily_ai_request_cap)
        except OperationalError as exc:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Service temporarily waking up. Please retry or call {settings.business_phone}.",
            ) from exc

        if not under_cap:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Daily assistant limit reached. Please call {settings.business_phone}.",
            )

        session_id = (payload.session_id or "").strip() or f"dt_{secrets.token_hex(8)}"
        res = await assistant.handle_message(
            db=db,
            session_id=session_id,
            user_message=cleaned,
            preferred_language=payload.language,
        )
        return AssistantChatResponse(
            session_id=session_id,
            reply=res.reply,
            language=res.language,
            sources=res.sources,
            ai_enabled=res.ai_enabled,
            inquiry_saved=res.inquiry_saved,
            reference_code=res.reference_code,
        )

    return router
