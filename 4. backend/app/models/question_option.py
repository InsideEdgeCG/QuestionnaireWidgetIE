from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Identity,
    Integer,
    Text,
    text
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base
from app.models.question import Question


class QuestionOption(Base):
    __tablename__ = "question_options"
    __table_args__ = {"schema": "public"}

    option_id: Mapped[int] = mapped_column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    question_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("public.questions.question_id"),
        nullable=False
    )

    option_text: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    display_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )