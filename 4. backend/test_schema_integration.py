from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine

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


def test_schema_integration():
    questionnaire_id = 2

    print("=" * 60)
    print("POSTGRESQL AND PYDANTIC INTEGRATION TEST")
    print("=" * 60)

    with Session(engine) as session:

        # 1. Retrieve the published questionnaire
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

        result = session.execute(stmt).one_or_none()

        if result is None:
            raise AssertionError(
                "No published questionnaire found."
            )

        client, questionnaire, version = result

        print("PASS: Published questionnaire retrieved")

        # 2. Retrieve questionnaire questions
        questions = session.scalars(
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

        # 3. Retrieve options and media for each question
        for question in questions:

            options = session.scalars(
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

            media = session.scalars(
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

        print("PASS: Questions converted into schemas")
        print("PASS: Options and media processed")

        # 7. Construct the questionnaire version schema
        version_schema = QuestionnaireVersionResponse(
            version_id=version.version_id,
            version_number=version.version_number,
            status=version.status,
            published_at=version.published_at,
            design_settings=version.design_settings,
            questions=question_schemas,
        )

        print("PASS: Version schema constructed")

        # 8. Construct the complete questionnaire schema
        questionnaire_schema = QuestionnaireResponse(
            questionnaire_id=questionnaire.questionnaire_id,
            questionnaire_name=questionnaire.questionnaire_name,
            client_id=client.client_id,
            client_name=client.client_name,
            version=version_schema,
        )

        print("PASS: Complete questionnaire schema constructed")

        # 9. Verify the known development sample
        assert questionnaire_schema.questionnaire_id == 2
        assert questionnaire_schema.version.version_id == 1
        assert questionnaire_schema.version.status == "published"
        assert len(questionnaire_schema.version.questions) == 1

        first_question = questionnaire_schema.version.questions[0]

        assert first_question.question_id == 1

        assert [
            option.option_text
            for option in first_question.options
        ] == ["Yes", "No"]

        assert first_question.media == []

        print("PASS: Retrieved sample data verified")

        # 10. Generate the complete JSON response
        print()
        print("=" * 60)
        print("GENERATED QUESTIONNAIRE JSON")
        print("=" * 60)

        print(
            questionnaire_schema.model_dump_json(indent=2)
        )

        print("=" * 60)
        print("SCHEMA INTEGRATION TEST PASSED")
        print("=" * 60)


if __name__ == "__main__":
    test_schema_integration()