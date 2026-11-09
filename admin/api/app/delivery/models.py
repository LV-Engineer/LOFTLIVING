from datetime import datetime
from decimal import Decimal

from sqlalchemy import Numeric
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base


class Warehouse(Base):
    __tablename__ = "warehouses"

    ref: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    city_name: Mapped[str | None]
    city_ref: Mapped[str | None]
    number: Mapped[str | None]
    category: Mapped[str | None]
    type_ref: Mapped[str | None]
    latitude: Mapped[float | None]
    longitude: Mapped[float | None]
    max_place_weight: Mapped[Decimal | None] = mapped_column(Numeric(8, 2))
    max_total_weight: Mapped[Decimal | None] = mapped_column(Numeric(8, 2))
    updated_at: Mapped[datetime]
