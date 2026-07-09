from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_roadmap_rejects_invalid_experience():
    payload = {
        "goal_title": "Backend Developer",
        "experience": "Not a real option",
        "known_skills": ["Python"],
        "learning_style": "Project Based",
        "weekly_hours": 15,
    }
    response = client.post("/roadmap", json=payload)
    assert response.status_code == 422


def test_roadmap_rejects_zero_weekly_hours():
    payload = {
        "goal_title": "Backend Developer",
        "experience": "Less than 1 year",
        "known_skills": ["Python"],
        "learning_style": "Project Based",
        "weekly_hours": 0,
    }
    response = client.post("/roadmap", json=payload)
    assert response.status_code == 422


def test_project_requires_roadmap_id_or_goal_and_skills():
    response = client.post("/project", json={})
    assert response.status_code == 422


def test_chat_against_unknown_roadmap_returns_404():
    response = client.post(
        "/chat", json={"roadmap_id": "does-not-exist", "message": "Hello?"}
    )
    assert response.status_code == 404


def test_interview_questions_rejects_missing_roadmap_id():
    response = client.post("/interview-questions", json={})
    assert response.status_code == 422


def test_interview_questions_against_unknown_roadmap_returns_404():
    response = client.post(
        "/interview-questions", json={"roadmap_id": "does-not-exist", "count": 3}
    )
    assert response.status_code == 404


def test_interview_questions_rejects_invalid_count():
    response = client.post(
        "/interview-questions", json={"roadmap_id": "some-id", "count": 12}
    )
    assert response.status_code == 422

