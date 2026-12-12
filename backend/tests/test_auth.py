
from app.core.security import create_access_token
from app.models.user import User, UserRole


def test_login_success(client, admin_user):
    response = client.post(
        "/api/v1/auth/login",
        json={
            "username": "admin_test",
            "password": "AdminTest123!",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_invalid_password(client, admin_user):
    response = client.post(
        "/api/v1/auth/login",
        json={
            "username": "admin_test",
            "password": "Incorrecta123!",
        },
    )

    assert response.status_code == 401


def test_login_unknown_user(client):
    response = client.post(
        "/api/v1/auth/login",
        json={
            "username": "usuario_inexistente",
            "password": "CualquierPassword123!",
        },
    )

    assert response.status_code == 401


def test_login_inactive_user(client, db_session):
    user = User(
        username="inactive_test",
        full_name="Usuario Inactivo",
        email="inactive_test@example.com",
        password_hash="hash_no_utilizado",
        role=UserRole.DRIVER,
        is_active=False,
    )

    db_session.add(user)
    db_session.commit()

    response = client.post(
        "/api/v1/auth/login",
        json={
            "username": "inactive_test",
            "password": "CualquierPassword123!",
        },
    )

    assert response.status_code == 401

def test_get_profile_without_token(client):
    response = client.get("/api/v1/auth/me")

    assert response.status_code == 401


def test_get_profile_with_valid_token(client, admin_user):
    token = create_access_token(
        subject=str(admin_user.id)
    )

    response = client.get(
        "/api/v1/auth/me",
        headers={
            "Authorization": f"Bearer {token}",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["username"] == "admin_test"
    assert data["full_name"] == "Administrador de Prueba"
    assert data["role"] == "ADMIN"
    assert data["is_active"] is True
