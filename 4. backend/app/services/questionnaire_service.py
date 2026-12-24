from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import (
    Client,
    Questionnaire,
    QuestionnaireVersion,
    Question,
    QuestionOption,
    QuestionMedia,
)

from app.schemas import (
    QuestionOptionResponse,
    QuestionMediaResponse,
    QuestionResponse,
    QuestionnaireVersionResponse,
    QuestionnaireResponse,
)


def get_published_questionnaire(
    db: Session,
    questionnaire_id: int,
) -> QuestionnaireResponse | None:

    # 1. Retrieve the latest published questionnaire version
    stmt = (
        select(
            Client,
            Questionnaire,
            QuestionnaireVersion,
        )
        .join(
            Questionnaire,
            Questionnaire.client_id == Client.client_id,
        )
        .join(
            QuestionnaireVersion,
            QuestionnaireVersion.questionnaire_id
            == Questionnaire.questionnaire_id,
        )
        .where(
            Questionnaire.questionnaire_id == questionnaire_id,
            Client.is_active.is_(True),
            Questionnaire.is_active.is_(True),
            QuestionnaireVersion.status == "published",
        )
        .order_by(
            QuestionnaireVersion.version_number.desc()
        )
        .limit(1)
    )

    result = db.execute(stmt).one_or_none()

    if result is None:
        return None

    client, questionnaire, version = result

    # 2. Retrieve questions
    questions = db.scalars(
        select(Question)
        .where(
            Question.version_id == version.version_id
        )
        .order_by(
            Question.display_order,
            Question.question_id,
        )
    ).all()

    question_schemas = []

    # 3. Retrieve options and media
    for question in questions:

        options = db.scalars(
            select(QuestionOption)
            .where(
                QuestionOption.question_id
                == question.question_id
            )
            .order_by(
                QuestionOption.display_order,
                QuestionOption.option_id,
            )
        ).all()

        media = db.scalars(
            select(QuestionMedia)
            .where(
                QuestionMedia.question_id
                == question.question_id,
                QuestionMedia.is_active.is_(True),
            )
            .order_by(
                QuestionMedia.display_order,
                QuestionMedia.media_id,
            )
        ).all()

        # 4. Convert options into Pydantic schemas
        option_schemas = [
            QuestionOptionResponse.model_validate(option)
            for option in options
        ]

        # 5. Convert media into Pydantic schemas
        media_schemas = [
            QuestionMediaResponse.model_validate(item)
            for item in media
        ]

        # 6. Construct the question schema
        question_schema = QuestionResponse(
            question_id=question.question_id,
            question_text=question.question_text,
            question_type=question.question_type,
            is_required=question.is_required,
            display_order=question.display_order,
            options=option_schemas,
            media=media_schemas,
        )

        question_schemas.append(question_schema)

    # 7. Construct the questionnaire version schema
    version_schema = QuestionnaireVersionResponse(
        version_id=version.version_id,
        version_number=version.version_number,
        status=version.status,
        published_at=version.published_at,
        design_settings=version.design_settings,
        questions=question_schemas,
    )

    # 8. Return the complete questionnaire
    return QuestionnaireResponse(
        questionnaire_id=questionnaire.questionnaire_id,
        questionnaire_name=questionnaire.questionnaire_name,
        client_id=client.client_id,
        client_name=client.client_name,
        version=version_schema,
    )