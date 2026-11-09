from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base


class Manager(Base):
    __tablename__ = "managers"

    email: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    is_active: Mapped[bool]
    is_admin: Mapped[bool]
