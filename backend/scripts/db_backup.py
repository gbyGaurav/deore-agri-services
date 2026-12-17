"""Portable database export & restore utility for SQLite and Neon PostgreSQL.

Usage:
    python scripts/db_backup.py export --file ../backups/deore_backup.json
    python scripts/db_backup.py restore --file ../backups/deore_backup.json

Never store backup files inside public/ or dist/ or commit them to Git.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.db import (  # noqa: E402
    Customer,
    NotificationLog,
    ServiceInquiry,
    create_db_engine,
    init_db,
    make_session_factory,
)


def _parse_dt(val: str | None) -> datetime | None:
    if not val:
        return None
    dt = datetime.fromisoformat(val)
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def export_database(database_url: str, output_path: Path) -> dict[str, int]:
    engine = create_db_engine(database_url)
    SessionLocal = make_session_factory(engine)
    try:
        with SessionLocal() as db:
            customers = db.query(Customer).order_by(Customer.id.asc()).all()
            inquiries = db.query(ServiceInquiry).order_by(ServiceInquiry.id.asc()).all()
            notifications = db.query(NotificationLog).order_by(NotificationLog.id.asc()).all()

            payload = {
                "exported_at": datetime.now(timezone.utc).isoformat(),
                "customers": [
                    {
                        "name": c.name,
                        "phone": c.phone,
                        "village": c.village,
                        "whatsapp_consent": c.whatsapp_consent,
                        "consent_recorded_at": c.consent_recorded_at.isoformat() if c.consent_recorded_at else None,
                        "created_at": c.created_at.isoformat() if c.created_at else None,
                    }
                    for c in customers
                ],
                "inquiries": [
                    {
                        "reference_code": i.reference_code,
                        "customer_name": i.customer_name,
                        "phone": i.phone,
                        "village": i.village,
                        "service_id": i.service_id,
                        "service_name": i.service_name,
                        "area_or_duration": i.area_or_duration,
                        "preferred_date": i.preferred_date,
                        "message": i.message,
                        "language": i.language,
                        "whatsapp_consent": i.whatsapp_consent,
                        "consent_recorded_at": i.consent_recorded_at.isoformat() if i.consent_recorded_at else None,
                        "status": i.status,
                        "owner_notes": i.owner_notes,
                        "created_at": i.created_at.isoformat() if i.created_at else None,
                    }
                    for i in inquiries
                ],
                "notifications": [
                    {
                        "inquiry_reference_code": n.inquiry.reference_code if n.inquiry else "",
                        "channel": n.channel,
                        "recipient": n.recipient,
                        "message_text": n.message_text,
                        "status": n.status,
                        "error_detail": n.error_detail,
                        "created_at": n.created_at.isoformat() if n.created_at else None,
                        "sent_at": n.sent_at.isoformat() if n.sent_at else None,
                    }
                    for n in notifications
                ],
            }
    finally:
        engine.dispose()

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return {
        "customers": len(payload["customers"]),
        "inquiries": len(payload["inquiries"]),
        "notifications": len(payload["notifications"]),
    }


def restore_database(database_url: str, input_path: Path) -> dict[str, int]:
    """Idempotently restore customers, inquiries, and notifications without dropping existing data."""
    payload = json.loads(input_path.read_text(encoding="utf-8"))
    engine = create_db_engine(database_url)
    init_db(engine)
    SessionLocal = make_session_factory(engine)
    added = {"customers": 0, "inquiries": 0, "notifications": 0}

    try:
        with SessionLocal() as db:
            phone_to_customer: dict[str, Customer] = {
                c.phone: c for c in db.query(Customer).all()
            }
            for c_data in payload.get("customers", []):
                phone = c_data["phone"]
                if phone not in phone_to_customer:
                    row = Customer(
                        name=c_data["name"],
                        phone=phone,
                        village=c_data["village"],
                        whatsapp_consent=bool(c_data.get("whatsapp_consent", False)),
                        consent_recorded_at=_parse_dt(c_data.get("consent_recorded_at")),
                        created_at=_parse_dt(c_data.get("created_at")) or datetime.now(timezone.utc),
                    )
                    db.add(row)
                    db.flush()
                    phone_to_customer[phone] = row
                    added["customers"] += 1

            ref_to_inquiry: dict[str, ServiceInquiry] = {
                i.reference_code: i for i in db.query(ServiceInquiry).all()
            }
            for i_data in payload.get("inquiries", []):
                ref = i_data["reference_code"]
                if ref not in ref_to_inquiry:
                    cust = phone_to_customer.get(i_data["phone"])
                    if cust is None:
                        cust = Customer(
                            name=i_data["customer_name"],
                            phone=i_data["phone"],
                            village=i_data["village"],
                            whatsapp_consent=bool(i_data.get("whatsapp_consent", False)),
                        )
                        db.add(cust)
                        db.flush()
                        phone_to_customer[cust.phone] = cust
                        added["customers"] += 1
                    row = ServiceInquiry(
                        reference_code=ref,
                        customer_id=cust.id,
                        customer_name=i_data["customer_name"],
                        phone=i_data["phone"],
                        village=i_data["village"],
                        service_id=i_data["service_id"],
                        service_name=i_data["service_name"],
                        area_or_duration=i_data.get("area_or_duration"),
                        preferred_date=i_data.get("preferred_date"),
                        message=i_data.get("message"),
                        language=i_data.get("language", "mr"),
                        whatsapp_consent=bool(i_data.get("whatsapp_consent", False)),
                        consent_recorded_at=_parse_dt(i_data.get("consent_recorded_at")),
                        status=i_data.get("status", "new"),
                        owner_notes=i_data.get("owner_notes"),
                        created_at=_parse_dt(i_data.get("created_at")) or datetime.now(timezone.utc),
                    )
                    db.add(row)
                    db.flush()
                    ref_to_inquiry[ref] = row
                    added["inquiries"] += 1

            for n_data in payload.get("notifications", []):
                inq = ref_to_inquiry.get(n_data.get("inquiry_reference_code", ""))
                if not inq:
                    continue
                exists = (
                    db.query(NotificationLog.id)
                    .filter(
                        NotificationLog.inquiry_id == inq.id,
                        NotificationLog.channel == n_data["channel"],
                    )
                    .first()
                )
                if not exists:
                    db.add(
                        NotificationLog(
                            inquiry_id=inq.id,
                            channel=n_data["channel"],
                            recipient=n_data["recipient"],
                            message_text=n_data["message_text"],
                            status=n_data.get("status", "ready"),
                            error_detail=n_data.get("error_detail"),
                            created_at=_parse_dt(n_data.get("created_at")) or datetime.now(timezone.utc),
                            sent_at=_parse_dt(n_data.get("sent_at")),
                        )
                    )
                    added["notifications"] += 1

            db.commit()
    finally:
        engine.dispose()
    return added


def main() -> int:
    parser = argparse.ArgumentParser(description="Export or restore Deore Tractor database records.")
    parser.add_argument("action", choices=["export", "restore"])
    parser.add_argument("--database-url", default=os.environ.get("DATABASE_URL", "sqlite:///./data/deore_tractor.db"))
    parser.add_argument("--file", required=True, help="Path to backup JSON file (keep outside public/ and dist/).")
    args = parser.parse_args()

    target = Path(args.file)
    if args.action == "export":
        counts = export_database(args.database_url, target)
        print(f"Exported records: {counts}")
    else:
        counts = restore_database(args.database_url, target)
        print(f"Restored new records: {counts}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
