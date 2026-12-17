from datetime import datetime
from uuid import UUID

from app.core.schemas import CamelModel
from app.support.enums import SupportStatus, SupportTopic


class SupportStatusIn(CamelModel):
    status: SupportStatus


class SupportOut(CamelModel):
    id: UUID
    topic: SupportTopic
    status: SupportStatus
    order_number: str | None
    description: str
    contact: str
    photo_urls: list[str]
    manager_email: str | None
    created_at: datetime
