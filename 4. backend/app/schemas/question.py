from pydantic import BaseModel, ConfigDict, Field

from app.schemas.question_option import QuestionOptionResponse
from app.schemas.question_media import QuestionMediaResponse


class QuestionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    question_id: int
    question_text: str
    question_type: str
    is_required: bool
    display_order: int

    options: list[QuestionOptionResponse] = Field(
        default_factory=list
    )

    media: list[QuestionMediaResponse] = Field(
        default_factory=list
    )