from app.core.schemas import CamelModel


class WarehouseOut(CamelModel):
    ref: str
    name: str
    city_name: str | None
    city_ref: str | None
    number: str | None
    category: str | None
    type_ref: str | None
    latitude: float | None
    longitude: float | None
    max_place_weight: float | None
    max_total_weight: float | None
