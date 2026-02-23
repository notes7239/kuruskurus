from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    scraper_port: int = 8000
    database_url: str = "postgresql+asyncpg://kuruskurus:changeme@localhost:5432/kuruskurus"
    sync_database_url: str = "postgresql://kuruskurus:changeme@localhost:5432/kuruskurus"
    backend_api_url: str = "http://localhost:3001/api/v1"
    ai_service_url: str = "http://localhost:8001"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
