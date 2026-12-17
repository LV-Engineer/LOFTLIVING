import logging
import re
from dataclasses import dataclass

import httpx

from app.core.config import n8n_ttn_url, notify_settings
from app.notifications.n8n import SECRET_HEADER

logger = logging.getLogger(__name__)

TIMEOUT_SECONDS = 40
UA_PREFIX = "38"
LOCAL_PHONE_LENGTH = 10
TTN_PATTERN = re.compile(r"\d{14}")


class TtnError(Exception):
    pass


@dataclass(frozen=True)
class TtnRequest:
    order_number: str
    client_name: str
    phone: str
    city_ref: str
    warehouse_ref: str
    weight: float
    cost: float


def normalize_phone(phone: str) -> str:
    digits = re.sub(r"\D", "", phone)
    if len(digits) == LOCAL_PHONE_LENGTH and digits.startswith("0"):
        return UA_PREFIX + digits
    return digits


def create_ttn(request: TtnRequest) -> str:
    url = n8n_ttn_url()
    if not url:
        raise TtnError("N8N_TTN_URL is not configured")
    settings = notify_settings()
    headers = {SECRET_HEADER: settings.secret} if settings and settings.secret else {}
    payload = {
        "order_number": request.order_number,
        "client_name": request.client_name,
        "phone": normalize_phone(request.phone),
        "city_ref": request.city_ref,
        "warehouse_ref": request.warehouse_ref,
        "weight": request.weight,
        "cost": request.cost,
    }
    try:
        response = httpx.post(url, json=payload, headers=headers, timeout=TIMEOUT_SECONDS)
        response.raise_for_status()
        ttn = response.json().get("ttn")
    except (httpx.HTTPError, ValueError) as error:
        logger.exception("Failed to create TTN for order %s", request.order_number)
        raise TtnError(str(error)) from error
    if not isinstance(ttn, str) or not TTN_PATTERN.fullmatch(ttn):
        logger.error("Unexpected TTN value for order %s: %r", request.order_number, ttn)
        raise TtnError("TTN has an unexpected format")
    return ttn
