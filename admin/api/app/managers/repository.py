from sqlalchemy import select
from sqlalchemy.orm import Session

from app.managers.models import Manager


def visible_manager_email(session: Session, email: str) -> str | None:
    managers = session.execute(select(Manager.email, Manager.is_admin)).all()
    if not managers:
        return None
    if any(row.email == email and row.is_admin for row in managers):
        return None
    return email
