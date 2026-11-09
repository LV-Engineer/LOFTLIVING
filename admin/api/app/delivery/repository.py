from decimal import Decimal

from sqlalchemy import ColumnElement, case, select
from sqlalchemy.orm import Session

from app.delivery.constants import VIEWPORT_LIMIT
from app.delivery.models import Warehouse
from app.delivery.schemas import WarehouseOut


def _accepts(weight: float) -> ColumnElement[bool]:
    limit = Decimal(str(weight))
    return case(
        (Warehouse.max_place_weight > 0, Warehouse.max_place_weight >= limit),
        (Warehouse.max_total_weight > 0, Warehouse.max_total_weight >= limit),
        else_=True,
    )


def _out(row: Warehouse) -> WarehouseOut:
    return WarehouseOut(
        ref=row.ref,
        name=row.name,
        city_name=row.city_name,
        city_ref=row.city_ref,
        number=row.number,
        category=row.category,
        type_ref=row.type_ref,
        latitude=row.latitude,
        longitude=row.longitude,
        max_place_weight=float(row.max_place_weight) if row.max_place_weight is not None else None,
        max_total_weight=float(row.max_total_weight) if row.max_total_weight is not None else None,
    )


def warehouses_in_bounds(
    session: Session, south: float, west: float, north: float, east: float, min_weight: float | None
) -> list[WarehouseOut]:
    query = select(Warehouse).where(
        Warehouse.latitude.between(south, north),
        Warehouse.longitude.between(west, east),
    )
    if min_weight is not None:
        query = query.where(_accepts(min_weight))
    return [_out(row) for row in session.scalars(query.limit(VIEWPORT_LIMIT))]


def find_warehouse(session: Session, ref: str, min_weight: float | None) -> WarehouseOut | None:
    query = select(Warehouse).where(Warehouse.ref == ref)
    if min_weight is not None:
        query = query.where(_accepts(min_weight))
    row = session.scalars(query).one_or_none()
    return _out(row) if row is not None else None
