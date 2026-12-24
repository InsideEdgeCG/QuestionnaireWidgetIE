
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
    AllowedDomain,
)


def main():
    questionnaire_id = 2

    with Session(engine) as session:

        # 1. Retrieve the active client, questionnaire,
        # and latest published version.
        stmt = (
            select(Client, Questionnaire, QuestionnaireVersion)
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
            print("No published questionnaire found.")
            return

        client, questionnaire, version = result

        # 2. Retrieve questions.
        questions = session.scalars(
            select(Question)
            .where(Question.version_id == version.version_id)
            .order_by(
                Question.display_order,
                Question.question_id,
            )
        ).all()

        # 3. Retrieve active allowed domains.
        domains = session.scalars(
            select(AllowedDomain)
            .where(
                AllowedDomain.questionnaire_id
                == questionnaire.questionnaire_id,
                AllowedDomain.is_active.is_(True),
            )
            .order_by(AllowedDomain.domain_id)
        ).all()

        # 4. Display questionnaire information.
        print("=" * 60)
        print("PUBLISHED QUESTIONNAIRE RETRIEVAL TEST")
        print("=" * 60)

        print("Client:", client.client_name)
        print("Questionnaire:", questionnaire.questionnaire_name)
        print("Questionnaire ID:", questionnaire.questionnaire_id)
        print("Version ID:", version.version_id)
        print("Version:", version.version_number)
        print("Status:", version.status)
        print("Design settings:", version.design_settings)
        print("Allowed domains:", [d.domain_name for d in domains])
        print("Total questions:", len(questions))

        # 5. Retrieve options and media for each question.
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

            print("-" * 60)
            print("Question ID:", question.question_id)
            print("Display order:", question.display_order)
            print("Question:", question.question_text)
            print("Type:", question.question_type)
            print("Required:", question.is_required)
            print("Options:", [o.option_text for o in options])
            print("Media count:", len(media))

        print("=" * 60)
        print("QUESTIONNAIRE RETRIEVAL COMPLETED SUCCESSFULLY")
        print("=" * 60)


if __name__ == "__main__":
    main()
