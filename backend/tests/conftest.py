
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.base import Base
from app.db.session import get_db
from app.core.security import hash_password
from app.models.user import User, UserRole


@pytest.fixture
def db_session():
    """Crea una base SQLite aislada para cada prueba."""

    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    TestingSessionLocal = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False,
    )

    Base.metadata.create_all(bind=engine)

    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture
def client(db_session):
    """Proporciona un cliente HTTP conectado a SQLite."""

    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


@pytest.fixture
def admin_user(db_session):
    """Crea un administrador de prueba."""

    user = User(
        username="admin_test",
        full_name="Administrador de Prueba",
        email="admin_test@example.com",
        password_hash=hash_password("AdminTest123!"),
        role=UserRole.ADMIN,
        is_active=True,
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    return user


@pytest.fixture
def driver_user(db_session):
    """Crea un conductor de prueba."""

    user = User(
        username="driver_test",
        full_name="Conductor de Prueba",
        email="driver_test@example.com",
        password_hash=hash_password("DriverTest123!"),
        role=UserRole.DRIVER,
        is_active=True,
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    return user
