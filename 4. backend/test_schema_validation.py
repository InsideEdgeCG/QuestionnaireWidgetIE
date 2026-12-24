from pydantic import ValidationError

#from app.schemas import ResponseAnswerCreate
from app.schemas import ResponseAnswerCreate, ResponseCreate

def test_individual_answers():
    test_cases = [
        (
            "Valid answer",
            {"question_id": 1, "answer_value": "Yes"},
            True,
        ),
        (
            "Zero question ID",
            {"question_id": 0, "answer_value": "Yes"},
            False,
        ),
        (
            "Negative question ID",
            {"question_id": -1, "answer_value": "Yes"},
            False,
        ),
        (
            "String question ID",
            {"question_id": "1", "answer_value": "Yes"},
            False,
        ),
        (
            "Empty answer",
            {"question_id": 1, "answer_value": ""},
            False,
        ),
        (
            "Numeric answer",
            {"question_id": 1, "answer_value": 123},
            False,
        ),
        (
            "Missing answer",
            {"question_id": 1},
            False,
        ),
        (
            "Unexpected field",
            {
                "question_id": 1,
                "answer_value": "Yes",
                "answer_id": 100,
            },
            False,
        ),
    ]

    passed = 0
    failed = 0

    print("=" * 60)
    print("INDIVIDUAL ANSWER SCHEMA VALIDATION")
    print("=" * 60)

    for name, payload, expected_valid in test_cases:
        try:
            ResponseAnswerCreate.model_validate(payload)
            actual_valid = True

        except ValidationError:
            actual_valid = False

        if actual_valid == expected_valid:
            print(f"PASS: {name}")
            passed += 1

        else:
            print(f"FAIL: {name}")
            failed += 1

    print("=" * 60)
    print(f"Total tests: {len(test_cases)}")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    print("=" * 60)

    if failed:
        raise AssertionError("Schema validation tests failed.")

    print("ALL INDIVIDUAL ANSWER TESTS PASSED")


#if __name__ == "__main__":
   # test_individual_answers()


#------------------------------------------------

def test_complete_submissions():
    valid_answer = {
        "question_id": 1,
        "answer_value": "Yes",
    }

    test_cases = [
        (
            "Valid single-answer submission",
            {
                "questionnaire_id": 2,
                "version_id": 1,
                "answers": [valid_answer],
            },
            True,
        ),
        (
            "Valid multiple-answer submission",
            {
                "questionnaire_id": 2,
                "version_id": 1,
                "answers": [
                    valid_answer,
                    {
                        "question_id": 2,
                        "answer_value": "No",
                    },
                ],
            },
            True,
        ),
        (
            "Zero questionnaire ID",
            {
                "questionnaire_id": 0,
                "version_id": 1,
                "answers": [valid_answer],
            },
            False,
        ),
        (
            "Negative version ID",
            {
                "questionnaire_id": 2,
                "version_id": -1,
                "answers": [valid_answer],
            },
            False,
        ),
        (
            "String questionnaire ID",
            {
                "questionnaire_id": "2",
                "version_id": 1,
                "answers": [valid_answer],
            },
            False,
        ),
        (
            "Missing version ID",
            {
                "questionnaire_id": 2,
                "answers": [valid_answer],
            },
            False,
        ),
        (
            "Empty answers list",
            {
                "questionnaire_id": 2,
                "version_id": 1,
                "answers": [],
            },
            False,
        ),
        (
            "Missing answers list",
            {
                "questionnaire_id": 2,
                "version_id": 1,
            },
            False,
        ),
        (
            "Duplicate question IDs",
            {
                "questionnaire_id": 2,
                "version_id": 1,
                "answers": [
                    valid_answer,
                    {
                        "question_id": 1,
                        "answer_value": "No",
                    },
                ],
            },
            False,
        ),
        (
            "Invalid nested answer",
            {
                "questionnaire_id": 2,
                "version_id": 1,
                "answers": [
                    {
                        "question_id": 1,
                        "answer_value": "",
                    },
                ],
            },
            False,
        ),
        (
            "Unexpected domain ID",
            {
                "questionnaire_id": 2,
                "version_id": 1,
                "answers": [valid_answer],
                "domain_id": 1,
            },
            False,
        ),
        (
            "Unexpected response ID",
            {
                "questionnaire_id": 2,
                "version_id": 1,
                "answers": [valid_answer],
                "response_id": 100,
            },
            False,
        ),
    ]

    passed = 0
    failed = 0

    print()
    print("=" * 60)
    print("COMPLETE SUBMISSION SCHEMA VALIDATION")
    print("=" * 60)

    for name, payload, expected_valid in test_cases:
        try:
            ResponseCreate.model_validate(payload)
            actual_valid = True

        except ValidationError:
            actual_valid = False

        if actual_valid == expected_valid:
            print(f"PASS: {name}")
            passed += 1

        else:
            print(f"FAIL: {name}")
            failed += 1

    print("=" * 60)
    print(f"Total tests: {len(test_cases)}")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    print("=" * 60)

    if failed:
        raise AssertionError(
            "Complete submission validation tests failed."
        )

    print("ALL COMPLETE SUBMISSION TESTS PASSED")


if __name__ == "__main__":
    test_individual_answers()
    test_complete_submissions()
