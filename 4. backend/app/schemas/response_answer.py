from pydantic import BaseModel, ConfigDict, Field


class ResponseAnswerCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    question_id: int = Field(gt=0, strict=True)

    answer_value: str = Field(
        min_length=1,
        strict=True
    )