from fastapi import APIRouter, FastAPI

from app.miniapp.router import router as miniapp_router
from app.orders.router import router as orders_router
from app.support.router import router as support_router

api_router = APIRouter(prefix="/api")
api_router.include_router(orders_router)
api_router.include_router(support_router)
api_router.include_router(miniapp_router)

app = FastAPI(docs_url=None, redoc_url=None)
app.include_router(api_router)
