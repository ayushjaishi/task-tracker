"""Integration test: talks to the running API over HTTP, backed by real Postgres.

Run against the stack:   docker compose --profile test run --rm test
Or locally:              API_URL=http://localhost:8000 pytest
"""
import os

import httpx
import pytest

API_URL = os.getenv("API_URL", "http://localhost:8000")


@pytest.fixture
def client():
    with httpx.Client(base_url=API_URL, timeout=10) as c:
        yield c


def test_task_lifecycle_against_real_api(client):
    # API and database are up
    assert client.get("/api/health").json() == {"status": "ok"}

    # Create
    created = client.post("/api/tasks", json={"title": "  ship the app  "})
    assert created.status_code == 201
    task = created.json()
    assert task["title"] == "ship the app"  # trimmed
    assert task["done"] is False
    task_id = task["id"]

    # Read: it was really persisted in Postgres
    listed = client.get("/api/tasks").json()
    assert any(t["id"] == task_id for t in listed)

    # Update
    updated = client.patch(f"/api/tasks/{task_id}", json={"done": True})
    assert updated.status_code == 200
    assert updated.json()["done"] is True

    # Validation: blank title is rejected
    assert client.post("/api/tasks", json={"title": "   "}).status_code == 422

    # Delete, then confirm it is gone
    assert client.delete(f"/api/tasks/{task_id}").status_code == 204
    assert client.delete(f"/api/tasks/{task_id}").status_code == 404
    assert all(t["id"] != task_id for t in client.get("/api/tasks").json())
