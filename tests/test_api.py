from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db

SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///./test_pizza.db"
engine = create_engine(SQLALCHEMY_TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_register_and_login():
    reg_res = client.post("/auth/register", json={"username": "student_test", "password": "password123"})
    assert reg_res.status_code == 200
    assert "access_token" in reg_res.json()

    login_res = client.post("/auth/login", data={"username": "student_test", "password": "password123"})
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()


def test_chat_flow():
    login_res = client.post("/auth/login", data={"username": "student_test", "password": "password123"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    session_res = client.post("/chat/session", headers=headers)
    assert session_res.status_code == 200
    session_id = session_res.json()["id"]

    msg_res = client.post("/chat/message", json={"session_id": session_id, "text": "Какое у вас меню?"}, headers=headers)
    assert msg_res.status_code == 200
    data = msg_res.json()
    assert data["user_message"]["text"] == "Какое у вас меню?"
    assert "Маргарита" in data["bot_message"]["text"]

    hist_res = client.get(f"/chat/history/{session_id}", headers=headers)
    assert hist_res.status_code == 200
    assert len(hist_res.json()["messages"]) == 2


def test_validation_and_unauthorized():
    unauth_res = client.post("/chat/session")
    assert unauth_res.status_code == 401

    login_res = client.post("/auth/login", data={"username": "student_test", "password": "password123"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    session_id = client.post("/chat/session", headers=headers).json()["id"]
    empty_res = client.post("/chat/message", json={"session_id": session_id, "text": ""}, headers=headers)
    assert empty_res.status_code == 422
