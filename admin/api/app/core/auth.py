from typing import Annotated

from fastapi import Depends, Header, HTTPException

ACCESS_EMAIL_HEADER = "Cf-Access-Authenticated-User-Email"


def get_current_email(
    email: Annotated[str | None, Header(alias=ACCESS_EMAIL_HEADER)] = None,
) -> str:
    if not email:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return email


EmailDep = Annotated[str, Depends(get_current_email)]
