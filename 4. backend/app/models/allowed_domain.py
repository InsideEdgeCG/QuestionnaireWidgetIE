from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Identity,
    Integer,
    String,
    text
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base
from app.models.questionnaire import Questionnaire


class AllowedDomain(Base):
    __tablename__ = "allowed_domains"
    __table_args__ = {"schema": "public"}

    domain_id: Mapped[int] = mapped_column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    questionnaire_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("public.questionnaires.questionnaire_id"),
        nullable=False
    )

    domain_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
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