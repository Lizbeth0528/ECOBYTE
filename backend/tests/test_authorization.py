
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

from app.api.deps import (
    get_current_user,
    require_admin,
    require_driver,
)
from app.models.user import User


def create_authorization_client(user: User):
    """Crea una API aislada para probar permisos por rol."""

    test_app = FastAPI()

    test_app.dependency_overrides[get_current_user] = lambda: user

    def admin_endpoint(
        current_user: User = Depends(require_admin),
    ):
        return {"message": "Acceso administrativo autorizado"}

    def driver_endpoint(
        current_user: User = Depends(require_driver),
    ):
        return {"message": "Acceso de conductor autorizado"}

    test_app.add_api_route(
        "/admin",
        admin_endpoint,
        methods=["GET"],
    )

    test_app.add_api_route(
        "/driver",
        driver_endpoint,
        methods=["GET"],
    )

    return TestClient(test_app)


def test_admin_can_access_admin_endpoint(admin_user):
    with create_authorization_client(admin_user) as client:
        response = client.get("/admin")

    assert response.status_code == 200


def test_driver_cannot_access_admin_endpoint(driver_user):
    with create_authorization_client(driver_user) as client:
        response = client.get("/admin")

    assert response.status_code == 403


def test_driver_can_access_driver_endpoint(driver_user):
    with create_authorization_client(driver_user) as client:
        response = client.get("/driver")

    assert response.status_code == 200


def test_admin_cannot_access_driver_endpoint(admin_user):
    with create_authorization_client(admin_user) as client:
        response = client.get("/driver")

    assert response.status_code == 403
