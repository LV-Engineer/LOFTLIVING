from datetime import datetime
from uuid import UUID

from sqlalchemy import BigInteger, text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base
from app.core.enums import pg_enum
from app.social.enums import SocialStatus


class SocialPost(Base):
    __tablename__ = "social_posts"

    id: Mapped[UUID] = mapped_column(primary_key=True, server_default=text("gen_random_uuid()"))
    number: Mapped[int]
    order_number: Mapped[str | None]
    brief: Mapped[str]
    photo_url: Mapped[str]
    caption: Mapped[str | None]
    status: Mapped[SocialStatus] = mapped_column(pg_enum(SocialStatus, "social_status"))
    publish_at: Mapped[datetime | None]
    published_at: Mapped[datetime | None]
    channel_message_id: Mapped[int | None] = mapped_column(BigInteger)
    error: Mapped[str | None]
    manager_email: Mapped[str | None]
    created_at: Mapped[datetime]


class BotVisit(Base):
    __tablename__ = "bot_visits"

    telegram_id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    source: Mapped[str]
