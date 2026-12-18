from datetime import datetime
from uuid import UUID

from sqlalchemy import delete, func, select, update
from sqlalchemy.orm import Session

from app.orders.models import Order
from app.social.constants import APPROVABLE, DELETABLE, REGENERABLE, SOCIAL_LIMIT, SOURCE_PREFIX
from app.social.enums import SocialStatus
from app.social.models import BotVisit, SocialPost
from app.social.schemas import SocialOut
from app.users.models import User

ORDERS_COUNT = (
    select(func.count(Order.id))
    .join(User, User.id == Order.user_id)
    .join(BotVisit, BotVisit.telegram_id == User.telegram_id)
    .where(BotVisit.source == func.concat(SOURCE_PREFIX, SocialPost.number))
    .correlate(SocialPost)
    .scalar_subquery()
)

SOCIAL_QUERY = (
    select(
        SocialPost.id,
        SocialPost.number,
        SocialPost.order_number,
        SocialPost.brief,
        SocialPost.photo_url,
        SocialPost.caption,
        SocialPost.status,
        SocialPost.publish_at,
        SocialPost.published_at,
        SocialPost.error,
        SocialPost.manager_email,
        ORDERS_COUNT.label("orders_count"),
        SocialPost.created_at,
    )
    .order_by(SocialPost.created_at.desc())
    .limit(SOCIAL_LIMIT)
)


def fetch_posts(session: Session) -> list[SocialOut]:
    rows = session.execute(SOCIAL_QUERY).mappings().all()
    return [SocialOut.model_validate(dict(row)) for row in rows]


def approve_post(session: Session, post_id: UUID, email: str, caption: str, publish_at: datetime) -> bool:
    updated = session.execute(
        update(SocialPost)
        .where(SocialPost.id == post_id, SocialPost.status.in_(APPROVABLE))
        .values(
            caption=caption,
            publish_at=publish_at,
            status=SocialStatus.APPROVED,
            error=None,
            manager_email=email,
        )
        .returning(SocialPost.id)
    ).scalar_one_or_none()
    session.commit()
    return updated is not None


def regenerate_post(session: Session, post_id: UUID) -> bool:
    updated = session.execute(
        update(SocialPost)
        .where(SocialPost.id == post_id, SocialPost.status.in_(REGENERABLE))
        .values(status=SocialStatus.NEW, caption=None, error=None)
        .returning(SocialPost.id)
    ).scalar_one_or_none()
    session.commit()
    return updated is not None


def delete_post(session: Session, post_id: UUID) -> bool:
    deleted = session.execute(
        delete(SocialPost)
        .where(SocialPost.id == post_id, SocialPost.status.in_(DELETABLE))
        .returning(SocialPost.id)
    ).scalar_one_or_none()
    session.commit()
    return deleted is not None
