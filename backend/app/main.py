
from fastapi import FastAPI

from app.api.router import api_router
from app.core.config import settings


app = FastAPI(
    title=settings.APP_NAME,
    description="API REST del sistema inteligente de monitoreo y gestión logística de residuos reciclables.",
    version=settings.APP_VERSION,
)

# API REST versionada.
app.include_router(
    api_router,
    prefix=settings.API_V1_PREFIX,
)


@app.get("/", tags=["General"])
def root():
    return {
        "message": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@app.get("/health", tags=["General"], include_in_schema=False)
def health_check():
    return {
        "status": "ok",
        "service": "ecobyte-backend",
        "environment": settings.ENVIRONMENT,
    }
