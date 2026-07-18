import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.app.main import app
from backend.app.database.connection import Base, get_db
from backend.app.utils.auth import get_password_hash
from backend.app.models.models import User, Category

# Setup isolated test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Override database dependency in FastAPI app
def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(scope="module", autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    
    # Seed a test admin user and category
    db = TestingSessionLocal()
    test_user = User(
        name="Test Admin",
        email="testadmin@example.com",
        password_hash=get_password_hash("password123"),
        role="Super Admin",
        is_active=True
    )
    test_category = Category(
        name="Test Starters",
        description="Appetizers for testing"
    )
    db.add(test_user)
    db.add(test_category)
    db.commit()
    
    yield
    
    Base.metadata.drop_all(bind=engine)

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert "Welcome to Dal Batti Junction API" in response.json()["message"]

def test_login_success():
    response = client.post(
        "/api/auth/login",
        data={"username": "testadmin@example.com", "password": "password123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["role"] == "Super Admin"

def test_login_invalid_credentials():
    response = client.post(
        "/api/auth/login",
        data={"username": "testadmin@example.com", "password": "wrongpassword"}
    )
    assert response.status_code == 401

def test_get_categories():
    response = client.get("/api/categories")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert data[0]["name"] == "Test Starters"

def test_create_order_no_auth():
    # Public customers can place orders
    # Let's test placing order (it will fail because menu_item_id 999 doesn't exist, which returns 400 Bad Request, proving it hits the handler)
    order_payload = {
        "table_id": None,
        "customer_name": "Test Guest",
        "customer_phone": "9999999999",
        "items": [{"menu_item_id": 999, "quantity": 2}]
    }
    response = client.post("/api/orders", json=order_payload)
    assert response.status_code == 400
    assert "not found" in response.json()["detail"]
