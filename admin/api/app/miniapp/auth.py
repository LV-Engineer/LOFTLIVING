import hashlib
import hmac
import json
import re
import time
from dataclasses import dataclass
from typing import Annotated
from urllib.parse import parse_qsl

from fastapi import Depends, Header, HTTPException

from app.core.config import telegram_bot_token
from app.miniapp.constants import INIT_DATA_HEADER, INIT_DATA_MAX_AGE_SECONDS, ORDER_NUMBER_PATTERN


@dataclass(frozen=True)
class MiniAppSession:
    telegram_id: int
    order_number: str


def _signature_valid(fields: dict[str, str], token: str) -> bool:
    received = fields.get("hash", "")
    check_string = "\n".join(f"{key}={value}" for key, value in sorted(fields.items()) if key != "hash")
    secret = hmac.new(b"WebAppData", token.encode(), hashlib.sha256).digest()
    expected = hmac.new(secret, check_string.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(received, expected)


def get_session(
    init_data: Annotated[str | None, Header(alias=INIT_DATA_HEADER)] = None,
) -> MiniAppSession:
    if not init_data:
        raise HTTPException(status_code=401, detail="Missing Telegram data")
    fields = dict(parse_qsl(init_data, keep_blank_values=True))
    if not _signature_valid(fields, telegram_bot_token()):
        raise HTTPException(status_code=401, detail="Invalid Telegram data")
    try:
        auth_date = int(fields["auth_date"])
        telegram_id = int(json.loads(fields["user"])["id"])
    except (KeyError, ValueError, TypeError) as error:
        raise HTTPException(status_code=401, detail="Invalid Telegram data") from error
    if time.time() - auth_date > INIT_DATA_MAX_AGE_SECONDS:
        raise HTTPException(status_code=401, detail="Telegram data expired")
    order_number = fields.get("start_param", "")
    if not re.fullmatch(ORDER_NUMBER_PATTERN, order_number):
        raise HTTPException(status_code=400, detail="Order is not specified")
    return MiniAppSession(telegram_id=telegram_id, order_number=order_number)


SessionDep = Annotated[MiniAppSession, Depends(get_session)]
