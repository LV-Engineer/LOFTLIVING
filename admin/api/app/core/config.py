import os
from dataclasses import dataclass
from functools import lru_cache

from sqlalchemy import URL


@lru_cache
def database_url() -> URL:
    return URL.create(
        "postgresql+psycopg",
        username=os.environ["POSTGRES_USER"],
        password=os.environ["POSTGRES_PASSWORD"],
        host=os.environ["DB_HOST"],
        database=os.environ["POSTGRES_DB"],
    )


def telegram_bot_token() -> str:
    return os.environ["TELEGRAM_BOT_TOKEN"]


def n8n_ttn_url() -> str | None:
    return os.environ.get("N8N_TTN_URL")


@dataclass(frozen=True)
class NotifySettings:
    url: str
    secret: str | None


def notify_settings() -> NotifySettings | None:
    url = os.environ.get("N8N_NOTIFY_URL")
    if not url:
        return None
    return NotifySettings(url=url, secret=os.environ.get("N8N_NOTIFY_SECRET"))
