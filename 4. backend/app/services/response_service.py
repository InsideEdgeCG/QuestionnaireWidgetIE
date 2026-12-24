import json

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.schemas.response import (
    ResponseCreate,
    ResponseSubmissionConfirmation,
)


def submit_questionnaire_response(
    db: Session,
    submission: ResponseCreate,
    domain_id: int,
) -> ResponseSubmissionConfirmation:

    # 1. Convert submitted answers into JSON

    answers_json = json.dumps(
        [
            answer.model_dump(mode="json")
            for answer in submission.answers
        ]
    )

    # 2. Prepare the secure database function call

    statement = text(
        """
        SELECT
            response_id,
            questionnaire_id,
            version_id,
            submitted_at
        FROM public.submit_questionnaire_response(
            :questionnaire_id,
            :version_id,
            :domain_id,
            CAST(:answers AS JSONB)
        )
        """
    )

    # 3. Prepare the function parameters

    parameters = {
        "questionnaire_id": submission.questionnaire_id,
        "version_id": submission.version_id,
        "domain_id": domain_id,
        "answers": answers_json,
    }

    try:

        # 4. Execute the secure submission function

        result = db.execute(
            statement,
            parameters,
        ).mappings().one()

        # 5. Prepare the submission confirmation

        confirmation = ResponseSubmissionConfirmation(
            response_id=result["response_id"],
            questionnaire_id=result["questionnaire_id"],
            version_id=result["version_id"],
            submitted_at=result["submitted_at"],
        )

        # 6. Commit the successful submission

        db.commit()

        return confirmation

    except Exception:

        # 7. Roll back unsuccessful submissions

        db.rollback()

        raise