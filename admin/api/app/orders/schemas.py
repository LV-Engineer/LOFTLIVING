from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import Field

from app.core.schemas import CamelModel
from app.orders.enums import OrderStatus


class OrderOut(CamelModel):
    id: UUID
    number: str
    status: OrderStatus
    category_name: str
    is_turnkey: bool
    parameters: str
    client_name: str | None
    phone: str | None
    username: str | None
    price: float | None
    suggested_price: float | None
    manager_email: str | None
    paid_at: datetime | None
    delivery_address: str | None
    tracking_number: str | None
    parcel_weight: float | None
    photo_urls: list[str]
    created_at: datetime


class StatusIn(CamelModel):
    status: OrderStatus


class WeightIn(CamelModel):
    weight: Decimal = Field(gt=0, max_digits=6, decimal_places=2)


class PriceIn(CamelModel):
    price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
