from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, HTTPException

from app.core.auth import EmailDep
from app.core.db import SessionDep
from app.notifications.n8n import notify_status
from app.managers.repository import visible_manager_email
from app.orders.constants import MANAGER_STATUSES
from app.orders.enums import OrderStatus
from app.orders.repository import change_status, fetch_orders, set_parcel_weight, set_price, take_order
from app.orders.schemas import OrderOut, PriceIn, StatusIn, WeightIn

router = APIRouter(prefix="/orders")


@router.get("")
def list_orders(session: SessionDep, email: EmailDep) -> list[OrderOut]:
    return fetch_orders(session, visible_manager_email(session, email))


@router.post("/{order_id}/take", status_code=204)
def take(order_id: UUID, session: SessionDep, email: EmailDep, background: BackgroundTasks) -> None:
    change = take_order(session, order_id, email)
    if change is None:
        raise HTTPException(status_code=409, detail="Order is not available")
    background.add_task(notify_status, change.telegram_id, change.number, OrderStatus.IN_PROGRESS)


@router.post("/{order_id}/status", status_code=204)
def set_status(
    order_id: UUID,
    body: StatusIn,
    session: SessionDep,
    email: EmailDep,
    background: BackgroundTasks,
) -> None:
    if body.status not in MANAGER_STATUSES:
        raise HTTPException(status_code=422, detail="Status is not allowed")
    change = change_status(session, order_id, email, body.status)
    if change is None:
        raise HTTPException(status_code=409, detail="Status cannot be changed")
    background.add_task(notify_status, change.telegram_id, change.number, body.status, change.price)


@router.put("/{order_id}/weight", status_code=204)
def update_weight(order_id: UUID, body: WeightIn, session: SessionDep, email: EmailDep) -> None:
    if not set_parcel_weight(session, order_id, email, body.weight):
        raise HTTPException(status_code=409, detail="Weight cannot be changed")


@router.put("/{order_id}/price", status_code=204)
def update_price(order_id: UUID, body: PriceIn, session: SessionDep, email: EmailDep) -> None:
    if not set_price(session, order_id, email, body.price):
        raise HTTPException(status_code=409, detail="Price cannot be changed")
