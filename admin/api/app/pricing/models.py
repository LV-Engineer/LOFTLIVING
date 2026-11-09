from decimal import Decimal

from sqlalchemy import Numeric
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base


class CategoryPrice(Base):
    __tablename__ = "category_prices"

    category: Mapped[str] = mapped_column(primary_key=True)
    base_price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
