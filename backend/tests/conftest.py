import os

import pytest
from sqlalchemy.engine import make_url

test_url = os.environ.get("TEST_DATABASE_URL")
test_name = os.environ.get("TEST_DATABASE_NAME")
if test_url:
    parsed_url = make_url(test_url)
    if parsed_url.drivername != "mysql+pymysql":
        raise pytest.UsageError("TEST_DATABASE_URL must use mysql+pymysql")
    test_name = parsed_url.database

if not test_name or not test_name.endswith("_test"):
    raise pytest.UsageError("Set TEST_DATABASE_NAME or TEST_DATABASE_URL to a dedicated MySQL schema ending in _test.")

if test_url:
    os.environ["DATABASE_URL"] = test_url
else:
    # Override any app DATABASE_URL, including values loaded from .env.
    os.environ["DATABASE_URL"] = ""
    os.environ["MYSQL_DATABASE"] = test_name
os.environ["JWT_SECRET"] = "test-secret-not-for-production-use-1234567890"
os.environ["LLM_PROVIDER"] = "mock"

from fastapi.testclient import TestClient  # noqa: E402
from app.core.db import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.routers import auth as auth_router  # noqa: E402
from app.seed import CUSTOMER_PW, STAFF_PW, seed  # noqa: E402


@pytest.fixture(autouse=True)
def fresh_db():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    seed()
    auth_router._FAILS.clear()
    yield


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def db():
    s = SessionLocal()
    yield s
    s.close()


def login(client, email, pw):
    r = client.post("/api/auth/login", json={"email": email, "password": pw})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture
def kabir(client):
    return login(client, "kabir@example.com", CUSTOMER_PW)


@pytest.fixture
def isha(client):
    return login(client, "isha@example.com", CUSTOMER_PW)


@pytest.fixture
def agent(client):
    return login(client, "agent@happyshelf-demo.com", STAFF_PW)


@pytest.fixture
def admin(client):
    return login(client, "admin@happyshelf-demo.com", STAFF_PW)


def new_ticket(client, headers, text, category="refund", order_id=None, subject="Help with my order"):
    r = client.post("/api/tickets", headers=headers, json={"category": category, "subject": subject, "description": text, "order_id": order_id})
    assert r.status_code == 201, r.text
    return r.json()


def say(client, headers, ticket_id, text):
    r = client.post(f"/api/tickets/{ticket_id}/messages", headers=headers, json={"content": text})
    assert r.status_code == 201, r.text
    return r.json()[-1]  # last message = AI reply
