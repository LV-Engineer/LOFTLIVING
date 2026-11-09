from uuid import UUID

from fastapi import APIRouter, HTTPException

from app.core.auth import EmailDep
from app.core.db import SessionDep
from app.managers.repository import visible_manager_email
from app.support.repository import change_support_status, fetch_support_requests
from app.support.schemas import SupportOut, SupportStatusIn

router = APIRouter(prefix="/support")


@router.get("")
def list_support_requests(session: SessionDep, email: EmailDep) -> list[SupportOut]:
    return fetch_support_requests(session, visible_manager_email(session, email))


@router.post("/{request_id}/status", status_code=204)
def set_support_status(request_id: UUID, body: SupportStatusIn, session: SessionDep, email: EmailDep) -> None:
    if not change_support_status(session, request_id, email, body.status):
        raise HTTPException(status_code=409, detail="Status cannot be changed")
