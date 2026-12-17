from app.core.schemas import CamelModel
from app.orders.enums import OrderStatus


class MiniAppOrderOut(CamelModel):
    number: str
    status: OrderStatus
    parcel_weight: float | None
    delivery_address: str | None


class DeliveryIn(CamelModel):
    warehouse_ref: str
