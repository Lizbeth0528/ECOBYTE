
def get_admin_token(client):
    """Obtiene un token de autenticación para el administrador."""

    response = client.post(
        "/api/v1/auth/login",
        json={
            "username": "admin_test",
            "password": "AdminTest123!",
        },
    )

    assert response.status_code == 200
    return response.json()["access_token"]


def test_admin_can_list_users(client, admin_user):
    token = get_admin_token(client)

    response = client.get(
        "/api/v1/users",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["username"] == "admin_test"


def test_admin_can_get_user(client, admin_user):
    token = get_admin_token(client)

    response = client.get(
        f"/api/v1/users/{admin_user.id}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["username"] == "admin_test"


def test_get_nonexistent_user_returns_404(client, admin_user):
    token = get_admin_token(client)

    response = client.get(
        "/api/v1/users/9999",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 404


def test_admin_can_create_user(client, admin_user):
    token = get_admin_token(client)

    response = client.post(
        "/api/v1/users",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "username": "new_driver",
            "full_name": "Nuevo Conductor",
            "email": "new_driver@example.com",
            "password": "DriverPass123!",
            "role": "DRIVER",
        },
    )

    assert response.status_code == 201

    data = response.json()
    assert data["username"] == "new_driver"
    assert data["role"] == "DRIVER"
    assert data["is_active"] is True
    assert "password_hash" not in data
    assert "password" not in data


def test_create_user_with_duplicate_username_returns_409(
    client,
    admin_user,
):
    token = get_admin_token(client)

    response = client.post(
        "/api/v1/users",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "username": "admin_test",
            "full_name": "Otro Administrador",
            "email": "another@example.com",
            "password": "AnotherPass123!",
            "role": "DRIVER",
        },
    )

    assert response.status_code == 409


def test_admin_can_update_user(client, admin_user, driver_user):
    token = get_admin_token(client)

    response = client.patch(
        f"/api/v1/users/{driver_user.id}",
        headers={"Authorization": f"Bearer {token}"},
        json={"full_name": "Conductor Actualizado"},
    )

    assert response.status_code == 200
    assert response.json()["full_name"] == "Conductor Actualizado"


def test_admin_can_change_user_password(
    client,
    admin_user,
    driver_user,
    db_session,
):
    from app.core.security import verify_password

    token = get_admin_token(client)

    response = client.patch(
        f"/api/v1/users/{driver_user.id}",
        headers={"Authorization": f"Bearer {token}"},
        json={"password": "NewPassword123!"},
    )

    assert response.status_code == 200

    db_session.refresh(driver_user)

    assert verify_password(
        "NewPassword123!",
        driver_user.password_hash,
    )


def test_admin_cannot_deactivate_own_account(client, admin_user):
    token = get_admin_token(client)

    response = client.patch(
        f"/api/v1/users/{admin_user.id}/deactivate",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 400


def test_admin_can_deactivate_driver(client, admin_user, driver_user):
    token = get_admin_token(client)

    response = client.patch(
        f"/api/v1/users/{driver_user.id}/deactivate",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["is_active"] is False


def test_driver_cannot_manage_users(client, driver_user):
    response = client.post(
        "/api/v1/auth/login",
        json={
            "username": "driver_test",
            "password": "DriverTest123!",
        },
    )

    assert response.status_code == 200
    token = response.json()["access_token"]

    response = client.get(
        "/api/v1/users",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403


def test_users_endpoint_requires_authentication(client):
    response = client.get("/api/v1/users")

    assert response.status_code == 401
