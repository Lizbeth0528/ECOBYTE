
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt.exceptions import InvalidTokenError
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.user import User, UserRole


bearer_scheme = HTTPBearer(auto_error=False)


def unauthorized_exception() -> HTTPException:
    """Genera una respuesta uniforme para tokens no válidos."""

    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudo validar la autenticación.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(
        bearer_scheme
    ),
    db: Session = Depends(get_db),
) -> User:
    """Obtiene el usuario autenticado a partir de su token JWT."""

    if credentials is None or credentials.scheme.lower() != "bearer":
        raise unauthorized_exception()

    try:
        payload = decode_access_token(credentials.credentials)
    except (InvalidTokenError, TypeError, ValueError):
        raise unauthorized_exception()

    subject = payload.get("sub")

    if (
        not isinstance(subject, str)
        or not subject.isascii()
        or not subject.isdecimal()
    ):
        raise unauthorized_exception()

    try:
        user_id = int(subject)
    except (ValueError, OverflowError):
        raise unauthorized_exception()

    if user_id <= 0:
        raise unauthorized_exception()

    user = db.get(User, user_id)

    if user is None or not user.is_active:
        raise unauthorized_exception()

    return user


def require_roles(*allowed_roles: UserRole):
    """Restringe el acceso a los roles autorizados."""

    def role_checker(
        current_user: User = Depends(get_current_user),
    ) -> User:

        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permisos para realizar esta operación.",
            )

        return current_user

    return role_checker


require_admin = require_roles(UserRole.ADMIN)

require_driver = require_roles(UserRole.DRIVER)
