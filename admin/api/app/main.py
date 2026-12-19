from fastapi import APIRouter, FastAPI

from app.orders.router import router as orders_router
from app.social.router import router as social_router
from app.support.router import router as support_router

api_router = APIRouter(prefix="/api")
api_router.include_router(orders_router)
api_router.include_router(support_router)
api_router.include_router(social_router)

app = FastAPI(docs_url=None, redoc_url=None)
app.include_router(api_router)
