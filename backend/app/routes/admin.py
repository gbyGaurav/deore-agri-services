"""Protected owner admin routes for inquiry workflow, customers, follow-ups, and CSV export."""

from __future__ import annotations

import csv
import io

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request, status
from fastapi.responses import Response
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.db import AdminUser, Customer, NotificationLog, ServiceInquiry, utc_now
from app.notifications import build_customer_followup_message, build_wa_me_url
from app.schemas import AdminLoginRequest, InquiryUpdateRequest
from app.security import create_session_token, revoke_session_token, verify_password, verify_session_token


def _client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _bearer_token(authorization: str | None = Header(default=None)) -> str:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip()
    return ""


def build_admin_router(get_db) -> APIRouter:
    router = APIRouter(prefix="/api/admin", tags=["admin"])

    def require_admin(
        request: Request,
        authorization: str | None = Header(default=None),
        db: Session = Depends(get_db),
    ) -> str:
        token = _bearer_token(authorization)
        settings = request.app.state.settings
        revoked = request.app.state.revoked_tokens
        username = verify_session_token(token, settings.admin_session_secret, revoked, db=db)
        if not username:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired admin session.")
        return username

    @router.post("/login")
    def admin_login(payload: AdminLoginRequest, request: Request, db: Session = Depends(get_db)):
        login_limiter = request.app.state.login_limiter
        allowed, retry_after = login_limiter.allow(f"login:{_client_ip(request)}")
        if not allowed:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many login attempts. Try again in {retry_after} seconds.",
            )

        user = db.query(AdminUser).filter(AdminUser.username == payload.username.strip()).first()
        if not user or not verify_password(payload.password, user.password_hash):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password.")

        settings = request.app.state.settings
        token = create_session_token(user.username, settings.admin_session_secret, settings.admin_token_ttl_seconds)
        return {"ok": True, "token": token, "username": user.username}

    @router.post("/logout")
    def admin_logout(
        request: Request,
        authorization: str | None = Header(default=None),
        db: Session = Depends(get_db),
    ):
        token = _bearer_token(authorization)
        if token:
            revoke_session_token(
                db=db,
                token=token,
                secret=request.app.state.settings.admin_session_secret,
                memory_revoked=request.app.state.revoked_tokens,
            )
        return {"ok": True}

    @router.get("/overview", dependencies=[Depends(require_admin)])
    def admin_overview(request: Request, db: Session = Depends(get_db)):
        settings = request.app.state.settings
        return {
            "total_inquiries": db.query(ServiceInquiry).count(),
            "new_inquiries": db.query(ServiceInquiry).filter(ServiceInquiry.status == "new").count(),
            "pending_confirmation": db.query(ServiceInquiry).filter(ServiceInquiry.status == "pending_confirmation").count(),
            "scheduled_inquiries": db.query(ServiceInquiry).filter(ServiceInquiry.status == "scheduled").count(),
            "completed_inquiries": db.query(ServiceInquiry).filter(ServiceInquiry.status == "completed").count(),
            "customers_count": db.query(Customer).count(),
            "pending_followups": db.query(NotificationLog).filter(NotificationLog.status.in_(["pending", "ready"])).count(),
            "whatsapp_provider": settings.whatsapp_provider,
            "ai_enabled": settings.ai_assistant_enabled,
        }

    @router.get("/inquiries", dependencies=[Depends(require_admin)])
    def list_inquiries(
        status_filter: str | None = Query(default=None, alias="status"),
        q: str | None = Query(default=None),
        db: Session = Depends(get_db),
    ):
        query = db.query(ServiceInquiry)
        if status_filter and status_filter != "all":
            query = query.filter(ServiceInquiry.status == status_filter)
        if q and q.strip():
            like = f"%{q.strip()}%"
            query = query.filter(
                or_(
                    ServiceInquiry.customer_name.ilike(like),
                    ServiceInquiry.phone.ilike(like),
                    ServiceInquiry.village.ilike(like),
                    ServiceInquiry.reference_code.ilike(like),
                    ServiceInquiry.service_name.ilike(like),
                )
            )
        rows = query.order_by(ServiceInquiry.created_at.desc(), ServiceInquiry.id.desc()).limit(300).all()
        return {
            "inquiries": [
                {
                    "id": r.id,
                    "reference_code": r.reference_code,
                    "customer_name": r.customer_name,
                    "phone": r.phone,
                    "village": r.village,
                    "service_id": r.service_id,
                    "service_name": r.service_name,
                    "area_or_duration": r.area_or_duration or "",
                    "preferred_date": r.preferred_date or "",
                    "message": r.message or "",
                    "language": r.language,
                    "whatsapp_consent": r.whatsapp_consent,
                    "status": r.status,
                    "owner_notes": r.owner_notes or "",
                    "created_at": r.created_at.isoformat() if r.created_at else None,
                }
                for r in rows
            ]
        }

    @router.patch("/inquiries/{inquiry_id}", dependencies=[Depends(require_admin)])
    def update_inquiry(inquiry_id: int, payload: InquiryUpdateRequest, db: Session = Depends(get_db)):
        row = db.query(ServiceInquiry).filter(ServiceInquiry.id == inquiry_id).first()
        if not row:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inquiry not found.")
        row.status = payload.status
        if payload.owner_notes is not None:
            row.owner_notes = payload.owner_notes.strip()
        row.updated_at = utc_now()
        db.commit()
        return {"ok": True, "id": row.id, "status": row.status, "owner_notes": row.owner_notes or ""}

    @router.get("/inquiries/{inquiry_id}/wa-link", dependencies=[Depends(require_admin)])
    def get_inquiry_wa_link(inquiry_id: int, request: Request, db: Session = Depends(get_db)):
        row = db.query(ServiceInquiry).filter(ServiceInquiry.id == inquiry_id).first()
        if not row:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inquiry not found.")
        text = build_customer_followup_message(row, request.app.state.settings)
        return {"ok": True, "wa_url": build_wa_me_url(row.phone, text)}

    @router.get("/inquiries/csv", dependencies=[Depends(require_admin)])
    def export_inquiries_csv(db: Session = Depends(get_db)):
        rows = db.query(ServiceInquiry).order_by(ServiceInquiry.created_at.desc(), ServiceInquiry.id.desc()).all()
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow([
            "reference_code",
            "created_at",
            "customer_name",
            "phone",
            "village",
            "service_name",
            "area_or_duration",
            "preferred_date",
            "whatsapp_consent",
            "status",
            "owner_notes",
            "message",
        ])
        for r in rows:
            writer.writerow([
                r.reference_code,
                r.created_at.isoformat() if r.created_at else "",
                r.customer_name,
                r.phone,
                r.village,
                r.service_name,
                r.area_or_duration or "",
                r.preferred_date or "",
                "yes" if r.whatsapp_consent else "no",
                r.status,
                r.owner_notes or "",
                r.message or "",
            ])
        return Response(
            content=buf.getvalue(),
            media_type="text/csv; charset=utf-8",
            headers={"Content-Disposition": 'attachment; filename="deore_tractor_inquiries.csv"'},
        )

    @router.get("/customers", dependencies=[Depends(require_admin)])
    def list_customers(db: Session = Depends(get_db)):
        customers = db.query(Customer).order_by(Customer.updated_at.desc(), Customer.id.desc()).limit(300).all()
        return {
            "customers": [
                {
                    "id": c.id,
                    "name": c.name,
                    "phone": c.phone,
                    "village": c.village,
                    "whatsapp_consent": c.whatsapp_consent,
                    "inquiry_count": len(c.inquiries),
                    "last_inquiry_at": c.updated_at.isoformat() if c.updated_at else None,
                }
                for c in customers
            ]
        }

    @router.get("/notifications", dependencies=[Depends(require_admin)])
    def list_notifications(db: Session = Depends(get_db)):
        rows = db.query(NotificationLog).order_by(NotificationLog.id.desc()).limit(300).all()
        return {
            "notifications": [
                {
                    "id": n.id,
                    "inquiry_id": n.inquiry_id,
                    "reference_code": n.inquiry.reference_code if n.inquiry else "",
                    "customer_name": n.inquiry.customer_name if n.inquiry else "",
                    "channel": n.channel,
                    "status": n.status,
                    "message_text": n.message_text,
                    "created_at": n.created_at.isoformat() if n.created_at else None,
                    "sent_at": n.sent_at.isoformat() if n.sent_at else None,
                }
                for n in rows
            ]
        }

    @router.post("/notifications/{notification_id}/mark-sent", dependencies=[Depends(require_admin)])
    def mark_notification_sent(notification_id: int, db: Session = Depends(get_db)):
        row = db.query(NotificationLog).filter(NotificationLog.id == notification_id).first()
        if not row:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found.")
        row.status = "sent"
        row.sent_at = utc_now()
        db.commit()
        return {"ok": True, "id": row.id, "status": row.status}

    return router
