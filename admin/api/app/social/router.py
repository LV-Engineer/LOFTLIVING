from uuid import UUID

from fastapi import APIRouter, HTTPException

from app.core.auth import EmailDep
from app.core.db import SessionDep
from app.social.repository import approve_post, delete_post, fetch_posts, regenerate_post
from app.social.schemas import SocialApproveIn, SocialOut

router = APIRouter(prefix="/social")


@router.get("")
def list_posts(session: SessionDep, email: EmailDep) -> list[SocialOut]:
    return fetch_posts(session)


@router.post("/{post_id}/approve", status_code=204)
def approve(post_id: UUID, body: SocialApproveIn, session: SessionDep, email: EmailDep) -> None:
    if not approve_post(session, post_id, email, body.caption, body.publish_at):
        raise HTTPException(status_code=409, detail="Post cannot be approved")


@router.post("/{post_id}/regenerate", status_code=204)
def regenerate(post_id: UUID, session: SessionDep, email: EmailDep) -> None:
    if not regenerate_post(session, post_id):
        raise HTTPException(status_code=409, detail="Post cannot be regenerated")


@router.delete("/{post_id}", status_code=204)
def remove(post_id: UUID, session: SessionDep, email: EmailDep) -> None:
    if not delete_post(session, post_id):
        raise HTTPException(status_code=409, detail="Post cannot be deleted")
