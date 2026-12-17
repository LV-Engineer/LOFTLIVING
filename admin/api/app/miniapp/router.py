import logging

from fastapi import APIRouter, BackgroundTasks, HTTPException, Query

from app.core.db import SessionDep
from app.delivery.repository import find_warehouse, warehouses_in_bounds
from app.delivery.schemas import WarehouseOut
from app.delivery.ttn import TtnError, TtnRequest, create_ttn
from app.miniapp.auth import SessionDep as MiniAppSessionDep
from app.miniapp.repository import fetch_order, fetch_ttn_context, set_delivery
from app.miniapp.schemas import DeliveryIn, MiniAppOrderOut
from app.notifications.n8n import notify_status
from app.orders.enums import OrderStatus

router = APIRouter(prefix="/app")
logger = logging.getLogger(__name__)


def _awaiting_order(session: SessionDep, auth: MiniAppSessionDep) -> MiniAppOrderOut:
    order = fetch_order(session, auth.telegram_id, auth.order_number)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status != OrderStatus.AWAITING_DELIVERY:
        raise HTTPException(status_code=409, detail="Order is not awaiting delivery")
    return order


@router.get("/order")
def get_order(session: SessionDep, auth: MiniAppSessionDep) -> MiniAppOrderOut:
    order = fetch_order(session, auth.telegram_id, auth.order_number)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.get("/warehouses")
def warehouses(
    session: SessionDep,
    auth: MiniAppSessionDep,
    south: float = Query(ge=-90, le=90),
    west: float = Query(ge=-180, le=180),
    north: float = Query(ge=-90, le=90),
    east: float = Query(ge=-180, le=180),
) -> list[WarehouseOut]:
    order = _awaiting_order(session, auth)
    return warehouses_in_bounds(session, south, west, north, east, order.parcel_weight)


@router.post("/delivery", status_code=204)
def choose_delivery(
    body: DeliveryIn, session: SessionDep, auth: MiniAppSessionDep, background: BackgroundTasks
) -> None:
    order = _awaiting_order(session, auth)
    chosen = find_warehouse(session, body.warehouse_ref, order.parcel_weight)
    if chosen is None:
        raise HTTPException(status_code=422, detail="Warehouse is not available for this order")
    address = f"{chosen.city_name}, {chosen.name}" if chosen.city_name else chosen.name
    context = fetch_ttn_context(session, auth.telegram_id, auth.order_number)
    if context is None or context.phone is None or context.price is None or context.weight is None or chosen.city_ref is None:
        raise HTTPException(status_code=422, detail="Order data is incomplete for creating a waybill")
    try:
        ttn = create_ttn(
            TtnRequest(
                order_number=auth.order_number,
                client_name=context.client_name,
                phone=context.phone,
                city_ref=chosen.city_ref,
                warehouse_ref=chosen.ref,
                weight=context.weight,
                cost=context.price,
            )
        )
    except TtnError as error:
        raise HTTPException(status_code=502, detail="Waybill was not created") from error
    if not set_delivery(session, auth.telegram_id, auth.order_number, address, chosen.ref, ttn):
        logger.error("Waybill %s for order %s was created but the order was not updated", ttn, auth.order_number)
        raise HTTPException(status_code=409, detail="Delivery cannot be chosen")
    background.add_task(notify_status, auth.telegram_id, auth.order_number, OrderStatus.DELIVERY, None, ttn)
