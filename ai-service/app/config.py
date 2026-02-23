from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    ai_service_port: int = 8001
    database_url: str = "postgresql+asyncpg://kuruskurus:changeme@localhost:5432/kuruskurus"
    anthropic_api_key: str = ""
    backend_api_url: str = "http://localhost:3001/api/v1"
    redis_url: str = "redis://localhost:6379"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
