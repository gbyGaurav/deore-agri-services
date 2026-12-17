"""WhatsApp link helpers, consent-based follow-up logs, optional SMTP & Meta Cloud API."""

from __future__ import annotations

import asyncio
import logging
import smtplib
from email.message import EmailMessage
from urllib.parse import quote

import httpx
from sqlalchemy.orm import Session

from app.config import Settings
from app.db import NotificationLog, ServiceInquiry, utc_now

logger = logging.getLogger(__name__)


def build_wa_me_url(phone: str, text: str) -> str:
    digits = "".join(ch for ch in (phone or "") if ch.isdigit())
    if len(digits) == 10:
        digits = "91" + digits
    elif len(digits) == 11 and digits.startswith("0"):
        digits = "91" + digits[1:]
    return f"https://wa.me/{digits}?text={quote(text or '', safe='')}"


def build_owner_inquiry_wa_message(inquiry: ServiceInquiry, settings: Settings) -> str:
    if inquiry.language == "en":
        return (
            f"Hello, I submitted a service inquiry ({inquiry.reference_code}) on {settings.business_name_en}:\n"
            f"Name: {inquiry.customer_name}\n"
            f"Village: {inquiry.village}\n"
            f"Service: {inquiry.service_name}\n"
            f"Area/Duration: {inquiry.area_or_duration or '-'}\n"
            f"Preferred Date: {inquiry.preferred_date or '-'}"
        )
    return (
        f"नमस्कार, मी {settings.business_name_mr} वेबसाइटवर सेवा विनंती ({inquiry.reference_code}) नोंदवली आहे:\n"
        f"नाव: {inquiry.customer_name}\n"
        f"गाव: {inquiry.village}\n"
        f"सेवा: {inquiry.service_name}\n"
        f"क्षेत्रफळ/वेळ: {inquiry.area_or_duration or '-'}\n"
        f"तारीख: {inquiry.preferred_date or '-'}"
    )


def build_customer_followup_message(inquiry: ServiceInquiry, settings: Settings) -> str:
    if inquiry.language == "en":
        return (
            f"Namaste {inquiry.customer_name}, thank you for contacting {settings.business_name_en} "
            f"(Ref: {inquiry.reference_code}) for {inquiry.service_name} at {inquiry.village}. "
            f"Bharat Yashwant Deore will confirm availability and quotation with you directly."
        )
    return (
        f"नमस्कार {inquiry.customer_name}, {settings.business_name_mr} येथे संपर्क साधल्याबद्दल धन्यवाद! "
        f"तुमची {inquiry.service_name} विनंती ({inquiry.reference_code}, गाव: {inquiry.village}) नोंदवली आहे. "
        f"भारत यशवंत देवरे लवकरच उपलब्धता व दराबाबत संवाद साधतील."
    )


def is_meta_cloud_configured(settings: Settings) -> bool:
    token = settings.meta_whatsapp_token.get_secret_value() if settings.meta_whatsapp_token else ""
    return bool(
        settings.whatsapp_provider == "meta_cloud"
        and token.strip()
        and (settings.meta_whatsapp_phone_number_id or "").strip()
    )


def create_followup_notification_record(
    db: Session,
    inquiry: ServiceInquiry,
    settings: Settings,
) -> NotificationLog | None:
    """Create a manual WhatsApp follow-up log entry ONLY if customer gave WhatsApp consent."""
    if not inquiry.whatsapp_consent:
        return None

    msg_text = build_customer_followup_message(inquiry, settings)
    channel = "whatsapp_meta_cloud" if is_meta_cloud_configured(settings) else "whatsapp_manual"
    row = NotificationLog(
        inquiry_id=inquiry.id,
        channel=channel,
        recipient=inquiry.phone,
        message_text=msg_text,
        status="pending" if channel == "whatsapp_meta_cloud" else "ready",
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


async def try_send_meta_cloud_ack(
    db: Session,
    notification: NotificationLog | None,
    inquiry: ServiceInquiry,
    settings: Settings,
) -> bool:
    """Attempt official Meta WhatsApp Cloud API send ONLY when fully configured and consented."""
    if notification is None or not inquiry.whatsapp_consent or not is_meta_cloud_configured(settings):
        return False

    token = settings.meta_whatsapp_token.get_secret_value() if settings.meta_whatsapp_token else ""
    phone_id = (settings.meta_whatsapp_phone_number_id or "").strip()
    digits = "".join(ch for ch in inquiry.phone if ch.isdigit())
    if len(digits) == 10:
        digits = "91" + digits

    url = f"https://graph.facebook.com/{settings.meta_whatsapp_api_version}/{phone_id}/messages"
    payload = {
        "messaging_product": "whatsapp",
        "to": digits,
        "type": "template",
        "template": {
            "name": settings.meta_whatsapp_template_ack,
            "language": {"code": "mr" if inquiry.language == "mr" else "en"},
            "components": [
                {
                    "type": "body",
                    "parameters": [
                        {"type": "text", "text": inquiry.customer_name},
                        {"type": "text", "text": inquiry.reference_code},
                        {"type": "text", "text": inquiry.service_name},
                    ],
                }
            ],
        },
    }
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.post(
                url,
                headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
                json=payload,
            )
        if 200 <= resp.status_code < 300:
            notification.status = "sent"
            notification.sent_at = utc_now()
            db.commit()
            return True
        notification.status = "failed"
        notification.error_detail = f"Meta Cloud HTTP {resp.status_code}"
        db.commit()
        return False
    except httpx.HTTPError as exc:
        notification.status = "failed"
        notification.error_detail = type(exc).__name__
        db.commit()
        return False


def send_owner_email_sync(settings: Settings, inquiry: ServiceInquiry) -> bool:
    pw = settings.smtp_password.get_secret_value() if settings.smtp_password else ""
    if not (settings.smtp_host.strip() and settings.smtp_user.strip() and pw.strip() and settings.owner_notify_email.strip()):
        return False

    msg = EmailMessage()
    msg["Subject"] = f"New Service Inquiry ({inquiry.reference_code}) — {inquiry.village}"
    msg["From"] = settings.smtp_user
    msg["To"] = settings.owner_notify_email
    msg.set_content(
        f"Reference: {inquiry.reference_code}\n"
        f"Customer: {inquiry.customer_name}\n"
        f"Phone: {inquiry.phone}\n"
        f"Village: {inquiry.village}\n"
        f"Service: {inquiry.service_name}\n"
        f"Area/Duration: {inquiry.area_or_duration or '-'}\n"
        f"Preferred Date: {inquiry.preferred_date or '-'}\n"
        f"WhatsApp Consent: {'Yes' if inquiry.whatsapp_consent else 'No'}\n"
        f"Message: {inquiry.message or '-'}\n"
    )
    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=12) as srv:
            srv.starttls()
            srv.login(settings.smtp_user, pw)
            srv.send_message(msg)
        return True
    except Exception as exc:
        logger.warning("Owner SMTP alert failed", extra={"error": type(exc).__name__})
        return False


async def dispatch_inquiry_notifications(
    db: Session,
    notification: NotificationLog | None,
    inquiry: ServiceInquiry,
    settings: Settings,
) -> dict[str, bool]:
    email_sent = await asyncio.to_thread(send_owner_email_sync, settings, inquiry)
    meta_sent = await try_send_meta_cloud_ack(db, notification, inquiry, settings)
    return {"email_sent": email_sent, "meta_whatsapp_sent": meta_sent}
