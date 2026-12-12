
from fastapi import APIRouter

from app.core.config import settings


router = APIRouter()


@router.get("/health", tags=["General"])
def health_check():
    return {
        "status": "ok",
        "service": "ecobyte-backend",
        "environment": settings.ENVIRONMENT,
        "version": settings.APP_VERSION,
    }
