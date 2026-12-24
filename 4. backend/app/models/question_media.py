from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Identity,
    Integer,
    String,
    Text,
    text
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base
from app.models.question import Question


class QuestionMedia(Base):
    __tablename__ = "question_media"
    __table_args__ = {"schema": "public"}

    media_id: Mapped[int] = mapped_column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    question_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("public.questions.question_id"),
        nullable=False
    )

    media_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    storage_key: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    file_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    alt_text: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    caption: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    display_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("1")
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("true")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )