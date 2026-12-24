import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(
        app,
        client=("127.0.0.1", 50000),
    ) as test_client:
        yield test_client

# --------------------------------------------------
# 1. Application endpoint tests
# --------------------------------------------------

def test_root_endpoint(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Welcome to the Questionnaire Platform API",
        "status": "running"
    }


def test_application_health(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy"
    }


def test_database_health(client):
    response = client.get("/health/database")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "database": "connected"
    }


# --------------------------------------------------
# 2. Published questionnaire retrieval
# --------------------------------------------------

def test_published_questionnaire(client):
    response = client.get("/api/v1/questionnaires/2")

    assert response.status_code == 200

    data = response.json()

    assert data["questionnaire_id"] == 2
    assert data["questionnaire_name"] == "Patient Eligibility Survey"
    assert data["client_id"] == 3
    assert data["client_name"] == "Demo Company A"

    version = data["version"]

    assert version["version_id"] == 1
    assert version["version_number"] == 1
    assert version["status"] == "published"
    assert version["published_at"] is not None
    assert isinstance(version["design_settings"], dict)

    questions = version["questions"]

    assert len(questions) == 1

    question = questions[0]

    assert question["question_id"] == 1
    assert question["question_text"] == (
        "Have you participated in a clinical trial before?"
    )
    assert question["question_type"] == "radio"
    assert question["is_required"] is True
    assert question["display_order"] == 1

    options = question["options"]

    assert len(options) == 2

    assert options[0]["option_id"] == 1
    assert options[0]["option_text"] == "Yes"
    assert options[0]["display_order"] == 1

    assert options[1]["option_id"] == 2
    assert options[1]["option_text"] == "No"
    assert options[1]["display_order"] == 2

    assert question["media"] == []


# --------------------------------------------------
# 3. Questionnaire not found tests
# --------------------------------------------------

def test_nonexistent_questionnaire(client):
    response = client.get(
        "/api/v1/questionnaires/999999"
    )

    assert response.status_code == 404
    assert response.json() == {
        "detail": "Published questionnaire not found."
    }


def test_unpublished_questionnaire(client):
    response = client.get("/api/v1/questionnaires/3")

    assert response.status_code == 404
    assert response.json() == {
        "detail": "Published questionnaire not found."
    }


# --------------------------------------------------
# 4. Invalid questionnaire ID tests
# --------------------------------------------------

@pytest.mark.parametrize(
    "questionnaire_id, expected_error",
    [
        ("0", "greater_than"),
        ("-1", "greater_than"),
        ("abc", "int_parsing"),
    ],
)
def test_invalid_questionnaire_id(
    client,
    questionnaire_id,
    expected_error
):
    response = client.get(
        f"/api/v1/questionnaires/{questionnaire_id}"
    )

    assert response.status_code == 422

    errors = response.json()["detail"]

    assert len(errors) >= 1
    assert errors[0]["type"] == expected_error
    assert errors[0]["loc"] == [
        "path",
        "questionnaire_id"
    ]


# --------------------------------------------------
# 5. Questionnaire response submission tests
# --------------------------------------------------

def valid_submission():
    return {
        "questionnaire_id": 2,
        "version_id": 1,
        "answers": [
            {
                "question_id": 1,
                "answer_value": "Yes",
            }
        ],
    }


def test_successful_response_submission(client):

    response = client.post(
        "/api/v1/responses",
        json=valid_submission(),
    )

    assert response.status_code == 201, response.text

    data = response.json()

    assert isinstance(data["response_id"], int)
    assert data["response_id"] > 0
    assert data["questionnaire_id"] == 2
    assert data["version_id"] == 1
    assert data["submitted_at"] is not None

    assert data["message"] == (
        "Questionnaire submitted successfully."
    )

    print(
        f"\nCreated test response ID: "
        f"{data['response_id']}"
    )


@pytest.mark.parametrize(
    "changes, expected_status, expected_detail",
    [
        (
            {
                "answers": [
                    {
                        "question_id": 1,
                        "answer_value": "Invalid option",
                    }
                ]
            },
            422,
            "An answer contains an invalid option.",
        ),
        (
            {
                "answers": [
                    {
                        "question_id": 999999,
                        "answer_value": "Yes",
                    }
                ]
            },
            422,
            "An answer references an invalid question.",
        ),
        (
            {"version_id": 999999},
            404,
            "Active published questionnaire not found.",
        ),
        (
            {"questionnaire_id": 999999},
            403,
            "Questionnaire domain is not authorized.",
        ),
        (
            {"answers": []},
            422,
            None,
        ),
        (
            {"domain_id": 1},
            422,
            None,
        ),
    ],
)
def test_invalid_response_submission(
    client,
    changes,
    expected_status,
    expected_detail,
):

    payload = valid_submission()
    payload.update(changes)

    response = client.post(
        "/api/v1/responses",
        json=payload,
    )

    assert response.status_code == expected_status, (
        response.text
    )

    if expected_detail is not None:
        assert response.json()["detail"] == expected_detail


def test_nonlocal_response_submission():

    with TestClient(
        app,
        client=("192.0.2.10", 50000),
    ) as external_client:

        response = external_client.post(
            "/api/v1/responses",
            json=valid_submission(),
        )

        assert response.status_code == 403

        assert response.json()["detail"] == (
            "Local prototype submissions only."
        )