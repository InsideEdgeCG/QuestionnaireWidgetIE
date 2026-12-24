from pydantic import BaseModel, ConfigDict


class QuestionMediaResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    media_id: int
    media_type: str
    file_name: str
    alt_text: str | None = None
    caption: str | None = None
    display_order: int