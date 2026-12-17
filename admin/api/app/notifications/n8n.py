import logging

import httpx

from app.core.config import notify_settings

logger = logging.getLogger(__name__)

SECRET_HEADER = "X-Admin-Secret"
TIMEOUT_SECONDS = 10


def notify_status(
    telegram_id: int, order_number: str, status: str, price: float | None = None, tracking_number: str | None = None
) -> None:
    settings = notify_settings()
    if settings is None:
        return
    headers = {SECRET_HEADER: settings.secret} if settings.secret else {}
    payload = {"telegramId": telegram_id, "orderId": order_number, "status": status, "price": price, "trackingNumber": tracking_number}
    try:
        httpx.post(settings.url, json=payload, headers=headers, timeout=TIMEOUT_SECONDS).raise_for_status()
    except httpx.HTTPError:
        logger.exception("Failed to notify client about order %s", order_number)
