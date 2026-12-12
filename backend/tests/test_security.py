
from datetime import timedelta

import jwt
import pytest
from jwt.exceptions import ExpiredSignatureError, InvalidTokenError

from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_password_hash_is_not_plaintext():
    password = "ECOBYTE_Test123!"

    hashed = hash_password(password)

    assert hashed != password
    assert hashed.startswith("$argon2")


def test_password_verification_success():
    password = "ECOBYTE_Test123!"

    hashed = hash_password(password)

    assert verify_password(password, hashed) is True


def test_password_verification_failure():
    hashed = hash_password("ECOBYTE_Test123!")

    assert verify_password("Incorrecta123!", hashed) is False


def test_create_and_decode_access_token():
    token = create_access_token(subject="123")

    payload = decode_access_token(token)

    assert payload["sub"] == "123"
    assert "iat" in payload
    assert "exp" in payload


def test_expired_access_token():
    token = create_access_token(
        subject="123",
        expires_delta=timedelta(seconds=-1),
    )

    with pytest.raises(ExpiredSignatureError):
        decode_access_token(token)


def test_invalid_access_token():
    with pytest.raises(InvalidTokenError):
        decode_access_token("token_invalido")


def test_token_signed_with_wrong_secret(monkeypatch):
    token = create_access_token(subject="123")

    monkeypatch.setattr(
        "app.core.security.settings.JWT_SECRET_KEY",
        "clave_incorrecta_para_pruebas_32bytes",
    )

    with pytest.raises(InvalidTokenError):
        decode_access_token(token)
