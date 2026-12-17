from datetime import datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from sqlalchemy import ForeignKey, Numeric, Text, text
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base
from app.core.enums import pg_enum
from app.orders.enums import OrderCategory, OrderStatus


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[UUID] = mapped_column(primary_key=True)
    number: Mapped[str]
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"))
    category: Mapped[OrderCategory] = mapped_column(pg_enum(OrderCategory, "order_category"))
    parameters: Mapped[dict[str, Any]] = mapped_column(JSONB)
    price: Mapped[Decimal | None] = mapped_column(Numeric(10, 2))
    photo_urls: Mapped[list[str]] = mapped_column(ARRAY(Text))
    status: Mapped[OrderStatus] = mapped_column(pg_enum(OrderStatus, "order_status"))
    manager_email: Mapped[str | None]
    paid_at: Mapped[datetime | None]
    delivery_address: Mapped[str | None]
    delivery_warehouse_ref: Mapped[str | None]
    tracking_number: Mapped[str | None]
    parcel_weight: Mapped[Decimal | None] = mapped_column(Numeric(6, 2))
    created_at: Mapped[datetime]


class OrderStatusHistory(Base):
    __tablename__ = "order_status_history"

    id: Mapped[UUID] = mapped_column(primary_key=True, server_default=text("gen_random_uuid()"))
    order_id: Mapped[UUID] = mapped_column(ForeignKey("orders.id"))
    status: Mapped[OrderStatus] = mapped_column(pg_enum(OrderStatus, "order_status"))
    changed_by_email: Mapped[str | None]
