from datetime import datetime
from uuid import UUID

from sqlalchemy import Text
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base
from app.core.enums import pg_enum
from app.support.enums import SupportStatus, SupportTopic


class SupportRequest(Base):
    __tablename__ = "support_requests"

    id: Mapped[UUID] = mapped_column(primary_key=True)
    created_at: Mapped[datetime]
    topic: Mapped[SupportTopic] = mapped_column(pg_enum(SupportTopic, "support_topic"))
    order_number: Mapped[str | None]
    description: Mapped[str]
    contact: Mapped[str]
    photo_urls: Mapped[list[str]] = mapped_column(ARRAY(Text))
    status: Mapped[SupportStatus] = mapped_column(pg_enum(SupportStatus, "support_status"))
    manager_email: Mapped[str | None]
