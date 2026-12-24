import logging

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    status,
)
from sqlalchemy.exc import DBAPIError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db

from app.schemas import (
    ResponseCreate,
    ResponseSubmissionConfirmation,
)

from app.services.domain_service import (
    resolve_allowed_domain,
)

from app.services.response_service import (
    submit_questionnaire_response,
)


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/responses",
    tags=["Responses"],
)


# Temporary domain context for local prototype testing.
# Replace with verified embedding context before deployment.

LOCAL_TEST_DOMAIN = "demo-company-a.example"


SUBMISSION_ERRORS = {
    "Invalid submission identifiers.": 422,
    "Active published questionnaire not found.": 404,
    "Invalid or inactive questionnaire domain.": 403,
    "Answers must be a JSON array.": 422,
    "At least one answer is required.": 422,
    "Invalid answer structure or blank answer.": 422,
    "Duplicate question IDs are not allowed.": 422,
    "An answer references an invalid question.": 422,
    "One or more required questions are unanswered.": 422,
    "Questionnaire contains an unsupported question type.": 422,
    "An answer contains an invalid option.": 422,
    "Questionnaire version does not exist.": 404,
    "Version does not belong to this questionnaire.": 422,
    "Responses can only be submitted to published questionnaire versions.": 409,
    "Domain does not belong to this questionnaire.": 403,
    "Responses cannot be submitted from inactive domains.": 403,
}


@router.post(
    "",
    response_model=ResponseSubmissionConfirmation,
    status_code=status.HTTP_201_CREATED,
    summary="Submit questionnaire responses",
    description=(
        "Validate and save questionnaire responses using "
        "the restricted PostgreSQL submission function. "
        "Currently restricted to local prototype testing."
    ),
    responses={
        403: {
            "description": "Submission not authorized"
        },
        404: {
            "description": "Published questionnaire not found"
        },
        409: {
            "description": "Questionnaire version conflict"
        },
        422: {
            "description": "Invalid questionnaire submission"
        },
        500: {
            "description": "Submission processing failed"
        },
    },
)
def create_response(
    submission: ResponseCreate,
    request: Request,
    db: Session = Depends(get_db),
) -> ResponseSubmissionConfirmation:

    # 1. Restrict temporary testing to local connections

    if (
        request.client is None
        or request.client.host not in {
            "127.0.0.1",
            "::1",
        }
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Local prototype submissions only.",
        )

    try:

        # 2. Resolve the registered test domain

        domain_id = resolve_allowed_domain(
            db=db,
            questionnaire_id=submission.questionnaire_id,
            domain_name=LOCAL_TEST_DOMAIN,
        )

        if domain_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Questionnaire domain is not authorized.",
            )

        # 3. Process and save the submission

        return submit_questionnaire_response(
            db=db,
            submission=submission,
            domain_id=domain_id,
        )

    except HTTPException:

        db.rollback()
        raise

    except DBAPIError as exc:

        db.rollback()

        # 4. Extract the PostgreSQL error safely

        original_error = exc.orig

        diagnostics = getattr(
            original_error,
            "diag",
            None,
        )

        error_message = getattr(
            diagnostics,
            "message_primary",
            None,
        )

        sqlstate = getattr(
            original_error,
            "sqlstate",
            None,
        )

        # 5. Return recognized validation errors

        if (
            sqlstate == "P0001"
            and error_message in SUBMISSION_ERRORS
        ):
            raise HTTPException(
                status_code=SUBMISSION_ERRORS[error_message],
                detail=error_message,
            ) from None

        if sqlstate == "22003":
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="A submitted numeric value is out of range.",
            ) from None

        # 6. Hide unexpected database error details

        logger.error(
            "Database submission failed. SQLSTATE: %s",
            sqlstate,
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process questionnaire submission.",
        ) from None

    except SQLAlchemyError:

        db.rollback()

        logger.error(
            "Unexpected database processing error."
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process questionnaire submission.",
        ) from None