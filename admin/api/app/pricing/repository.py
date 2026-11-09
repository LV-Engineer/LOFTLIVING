from sqlalchemy import select
from sqlalchemy.orm import Session

from app.pricing.models import CategoryPrice


def fetch_category_prices(session: Session) -> dict[str, float]:
    rows = session.execute(select(CategoryPrice.category, CategoryPrice.base_price)).all()
    return {row.category: float(row.base_price) for row in rows}
