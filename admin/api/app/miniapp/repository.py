from dataclasses import dataclass

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.miniapp.constants import CLIENT_ACTOR
from app.miniapp.schemas import MiniAppOrderOut
from app.orders.enums import OrderStatus
from app.orders.models import Order, OrderStatusHistory
from app.users.models import User


@dataclass(frozen=True)
class TtnContext:
    client_name: str
    phone: str | None
    price: float | None
    weight: float | None


def fetch_ttn_context(session: Session, telegram_id: int, number: str) -> TtnContext | None:
    row = session.execute(
        select(User.name, User.phone, Order.price, Order.parcel_weight)
        .join(User, User.id == Order.user_id)
        .where(Order.number == number, User.telegram_id == telegram_id)
    ).one_or_none()
    if row is None:
        return None
    return TtnContext(
        client_name=row.name,
        phone=row.phone,
        price=float(row.price) if row.price is not None else None,
        weight=float(row.parcel_weight) if row.parcel_weight is not None else None,
    )


def fetch_order(session: Session, telegram_id: int, number: str) -> MiniAppOrderOut | None:
    row = session.execute(
        select(Order.number, Order.status, Order.parcel_weight, Order.delivery_address)
        .join(User, User.id == Order.user_id)
        .where(Order.number == number, User.telegram_id == telegram_id)
    ).one_or_none()
    if row is None:
        return None
    return MiniAppOrderOut(
        number=row.number,
        status=row.status,
        parcel_weight=float(row.parcel_weight) if row.parcel_weight is not None else None,
        delivery_address=row.delivery_address,
    )


def set_delivery(
    session: Session, telegram_id: int, number: str, address: str, warehouse_ref: str, tracking_number: str
) -> bool:
    user_ids = select(User.id).where(User.telegram_id == telegram_id)
    order_id = session.execute(
        update(Order)
        .where(
            Order.number == number,
            Order.user_id.in_(user_ids),
            Order.status == OrderStatus.AWAITING_DELIVERY,
        )
        .values(
            delivery_address=address,
            delivery_warehouse_ref=warehouse_ref,
            tracking_number=tracking_number,
            status=OrderStatus.DELIVERY,
        )
        .returning(Order.id)
    ).scalar_one_or_none()
    if order_id is None:
        session.rollback()
        return False
    session.add(OrderStatusHistory(order_id=order_id, status=OrderStatus.DELIVERY, changed_by_email=CLIENT_ACTOR))
    session.commit()
    return True
