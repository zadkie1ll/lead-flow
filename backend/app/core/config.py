from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Lead Distribution API"
    api_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./lead_distribution.db"
    jwt_secret: str = "local-development-secret-change-me-32-bytes"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 480
    frontend_url: str = "http://localhost:5173"
    public_app_url: str = "http://localhost:5173"
    first_admin_email: str = "admin@example.com"
    first_admin_password: str = "ChangeMe123!"
    bitrix24_webhook_url: str | None = None
    bitrix_source_sync_interval_seconds: int = 86400
    bitrix_entity_poll_interval_seconds: int = 60
    telegram_bot_token: str | None = None
    distribution_timezone: str = "Europe/Moscow"
    distribution_switch_time: str = Field(default="17:00", pattern=r"^([01]\d|2[0-3]):[0-5]\d$")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
