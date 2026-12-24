from pydantic import BaseModel, ConfigDict


class QuestionOptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    option_id: int
    option_text: str
    display_order: int