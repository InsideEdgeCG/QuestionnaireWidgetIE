from fastapi import FastAPI, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database import engine

from app.api.routes.questionnaires import router as questionnaire_router
from app.api.routes.responses import router as response_router


app = FastAPI(
    title="Embeddable Questionnaire Platform",
    description="Backend API for the multi-client questionnaire platform.",
    version="0.1.0"
)


app.include_router(
    questionnaire_router,
    prefix="/api/v1"
)


app.include_router(
    response_router,
    prefix="/api/v1"
)


@app.get("/")
def root():
    return {
        "message": "Welcome to the Questionnaire Platform API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/health/database")
def database_health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected"
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection unavailable"
        )