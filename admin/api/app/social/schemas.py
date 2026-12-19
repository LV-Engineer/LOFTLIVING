from datetime import datetime
from uuid import UUID

from pydantic import Field

from app.core.schemas import CamelModel
from app.social.enums import SocialStatus


class SocialApproveIn(CamelModel):
    caption: str = Field(min_length=1, max_length=1024)
    publish_at: datetime


class SocialOut(CamelModel):
    id: UUID
    number: int
    order_number: str | None
    brief: str
    photo_url: str
    caption: str | None
    status: SocialStatus
    publish_at: datetime | None
    published_at: datetime | None
    error: str | None
    manager_email: str | None
    orders_count: int
    created_at: datetime
