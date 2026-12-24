from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.schemas.response_answer import ResponseAnswerCreate



class ResponseCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    questionnaire_id: int = Field(gt=0, strict=True)

    version_id: int = Field(gt=0, strict=True)

    answers: list[ResponseAnswerCreate] = Field(
        min_length=1
    )

    @model_validator(mode="after")
    def validate_unique_questions(self):
        question_ids = [
            answer.question_id for answer in self.answers
        ]

        if len(question_ids) != len(set(question_ids)):
            raise ValueError(
                "Duplicate question IDs are not allowed."
            )

        return self


class ResponseSubmissionConfirmation(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    response_id: int
    questionnaire_id: int
    version_id: int
    submitted_at: datetime
    message: str = "Questionnaire submitted successfully."