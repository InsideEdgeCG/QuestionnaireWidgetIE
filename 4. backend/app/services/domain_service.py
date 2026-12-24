from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.allowed_domain import AllowedDomain


def resolve_allowed_domain(
    db: Session,
    questionnaire_id: int,
    domain_name: str,
) -> int | None:

    normalized_domain = (
        domain_name.strip().lower().rstrip(".")
    )

    if not normalized_domain:
        return None

    statement = select(
        AllowedDomain.domain_id
    ).where(
        AllowedDomain.questionnaire_id == questionnaire_id,
        AllowedDomain.domain_name == normalized_domain,
        AllowedDomain.is_active.is_(True),
    )

    return db.execute(statement).scalar_one_or_none()