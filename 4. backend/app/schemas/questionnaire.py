from pydantic import BaseModel, ConfigDict

from app.schemas.questionnaire_version import (
    QuestionnaireVersionResponse,
)


class QuestionnaireResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    questionnaire_id: int
    questionnaire_name: str
    client_id: int
    client_name: str
    version: QuestionnaireVersionResponse