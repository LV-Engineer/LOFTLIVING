from uuid import UUID

from sqlalchemy import or_, select, update
from sqlalchemy.orm import Session

from app.support.constants import SOURCES, SUPPORT_LIMIT
from app.support.enums import SupportStatus
from app.support.models import SupportRequest
from app.support.schemas import SupportOut

SUPPORT_QUERY = (
    select(
        SupportRequest.id,
        SupportRequest.topic,
        SupportRequest.status,
        SupportRequest.order_number,
        SupportRequest.description,
        SupportRequest.contact,
        SupportRequest.photo_urls,
        SupportRequest.manager_email,
        SupportRequest.created_at,
    )
    .order_by(SupportRequest.created_at.desc())
    .limit(SUPPORT_LIMIT)
)


def fetch_support_requests(session: Session, only_manager: str | None = None) -> list[SupportOut]:
    query = SUPPORT_QUERY
    if only_manager is not None:
        query = query.where(SupportRequest.manager_email == only_manager)
    rows = session.execute(query).mappings().all()
    return [SupportOut.model_validate(dict(row)) for row in rows]


def change_support_status(session: Session, request_id: UUID, email: str, status: SupportStatus) -> bool:
    sources = SOURCES.get(status)
    if sources is None:
        return False
    updated = session.execute(
        update(SupportRequest)
        .where(
            SupportRequest.id == request_id,
            SupportRequest.status.in_(sources),
            or_(SupportRequest.manager_email.is_(None), SupportRequest.manager_email == email),
        )
        .values(status=status, manager_email=email)
        .returning(SupportRequest.id)
    ).scalar_one_or_none()
    if updated is None:
        session.rollback()
        return False
    session.commit()
    return True
