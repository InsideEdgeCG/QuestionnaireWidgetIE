from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.question import QuestionResponse


class QuestionnaireVersionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    version_id: int
    version_number: int
    status: str
    published_at: datetime | None = None

    design_settings: dict[str, Any] = Field(
        default_factory=dict
    )

    questions: list[QuestionResponse] = Field(
        default_factory=list
    )