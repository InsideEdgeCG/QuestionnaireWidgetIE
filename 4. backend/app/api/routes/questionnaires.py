from fastapi import APIRouter, Depends, HTTPException, Path, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import QuestionnaireResponse
from app.services.questionnaire_service import (
    get_published_questionnaire,
)


router = APIRouter(
    prefix="/questionnaires",
    tags=["Questionnaires"],
)


@router.get(
    "/{questionnaire_id}",
    response_model=QuestionnaireResponse,
    status_code=status.HTTP_200_OK,
    summary="Retrieve a published questionnaire",
    description=(
        "Retrieve the latest published version of an active "
        "questionnaire, including its questions, answer options, "
        "active media, and design settings."
    ),
    responses={
        404: {
            "description": "Published questionnaire not found"
        },
    },
)
def retrieve_questionnaire(
    questionnaire_id: int = Path(
        ...,
        gt=0,
        description="Unique questionnaire ID",
    ),
    db: Session = Depends(get_db),
) -> QuestionnaireResponse:

    questionnaire = get_published_questionnaire(
        db=db,
        questionnaire_id=questionnaire_id,
    )

    if questionnaire is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Published questionnaire not found.",
        )

    return questionnaire