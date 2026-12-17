from dataclasses import dataclass
from decimal import Decimal
from uuid import UUID

from sqlalchemy import func, or_, select, update
from sqlalchemy.orm import Session

from app.orders.constants import (
    CATEGORY_NAMES,
    ORDERS_LIMIT,
    PRICE_EDITABLE_STATUSES,
    SOURCES,
    TAKEABLE_STATUSES,
    WEIGHT_EDITABLE_STATUSES,
)
from app.orders.enums import OrderCategory, OrderStatus
from app.orders.models import Order, OrderStatusHistory
from app.orders.schemas import OrderOut
from app.pricing.repository import fetch_category_prices
from app.users.models import User

ORDERS_QUERY = (
    select(
        Order.id,
        Order.number,
        Order.status,
        Order.category,
        Order.photo_urls,
        func.coalesce(Order.parameters["raw_text"].as_string(), "").label("parameters"),
        User.name.label("client_name"),
        User.phone,
        User.username,
        Order.price,
        Order.manager_email,
        Order.paid_at,
        Order.delivery_address,
        Order.tracking_number,
        Order.parcel_weight,
        Order.created_at,
    )
    .join(User, User.id == Order.user_id)
    .order_by(Order.number.desc())
    .limit(ORDERS_LIMIT)
)

STATUS_REQUIREMENTS = {
    OrderStatus.AWAITING_PAYMENT: (Order.price.is_not(None),),
    OrderStatus.PRODUCTION: (Order.paid_at.is_not(None),),
    OrderStatus.AWAITING_DELIVERY: (Order.parcel_weight.is_not(None),),
    OrderStatus.DELIVERY: (Order.delivery_address.is_not(None),),
    OrderStatus.CANCELLED: (Order.paid_at.is_(None),),
}


def fetch_orders(session: Session, only_manager: str | None = None) -> list[OrderOut]:
    query = ORDERS_QUERY if only_manager is None else ORDERS_QUERY.where(Order.manager_email == only_manager)
    rows = session.execute(query).mappings().all()
    prices = fetch_category_prices(session)
    return [
        OrderOut.model_validate(
            {
                **row,
                "category_name": CATEGORY_NAMES[row["category"]],
                "is_turnkey": row["category"] == OrderCategory.TURNKEY,
                "suggested_price": prices.get(CATEGORY_NAMES[row["category"]]),
            }
        )
        for row in rows
    ]


@dataclass(frozen=True)
class StatusChange:
    telegram_id: int
    number: str
    price: float | None = None


def take_order(session: Session, order_id: UUID, email: str) -> StatusChange | None:
    with session.begin():
        row = session.execute(
            update(Order)
            .where(
                Order.id == order_id,
                or_(Order.manager_email.is_(None), Order.manager_email == email),
                Order.status.in_(TAKEABLE_STATUSES),
            )
            .values(
                manager_email=email,
                status=OrderStatus.IN_PROGRESS,
            )
            .returning(Order.user_id, Order.number)
        ).one_or_none()
        if row is None:
            return None
        session.add(
            OrderStatusHistory(order_id=order_id, status=OrderStatus.IN_PROGRESS, changed_by_email=email)
        )
        telegram_id = session.execute(select(User.telegram_id).where(User.id == row.user_id)).scalar_one()
    return StatusChange(telegram_id=telegram_id, number=row.number)


def change_status(session: Session, order_id: UUID, email: str, status: OrderStatus) -> StatusChange | None:
    with session.begin():
        row = session.execute(
            update(Order)
            .where(
                Order.id == order_id,
                or_(Order.manager_email.is_(None), Order.manager_email == email),
                Order.status.in_(SOURCES[status]),
                *STATUS_REQUIREMENTS.get(status, ()),
            )
            .values(status=status, manager_email=email)
            .returning(Order.user_id, Order.number, Order.price)
        ).one_or_none()
        if row is None:
            return None
        session.add(OrderStatusHistory(order_id=order_id, status=status, changed_by_email=email))
        telegram_id = session.execute(select(User.telegram_id).where(User.id == row.user_id)).scalar_one()
    return StatusChange(
        telegram_id=telegram_id,
        number=row.number,
        price=float(row.price) if row.price is not None else None,
    )


def set_parcel_weight(session: Session, order_id: UUID, email: str, weight: Decimal) -> bool:
    with session.begin():
        updated_id = session.execute(
            update(Order)
            .where(
                Order.id == order_id,
                Order.manager_email == email,
                Order.status.in_(WEIGHT_EDITABLE_STATUSES),
            )
            .values(parcel_weight=weight)
            .returning(Order.id)
        ).scalar_one_or_none()
    return updated_id is not None


def set_price(session: Session, order_id: UUID, email: str, price: Decimal) -> bool:
    with session.begin():
        updated_id = session.execute(
            update(Order)
            .where(
                Order.id == order_id,
                Order.manager_email == email,
                Order.status.in_(PRICE_EDITABLE_STATUSES),
                Order.paid_at.is_(None),
            )
            .values(price=price)
            .returning(Order.id)
        ).scalar_one_or_none()
    return updated_id is not None
