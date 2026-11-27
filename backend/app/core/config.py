from functools import lru_cache
from sqlalchemy.engine import URL, make_url
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str | None = None
    mysql_host: str = "127.0.0.1"
    mysql_port: int = 3306
    mysql_user: str = "supportdesk"
    mysql_password: str = ""
    mysql_database: str = "supportdesk"

    def mysql_url(self) -> URL:
        if self.database_url:
            url = make_url(self.database_url)
            if url.drivername != "mysql+pymysql":
                raise ValueError("DATABASE_URL must use mysql+pymysql")
            return url.update_query_dict({"charset": "utf8mb4"})
        return URL.create(
            "mysql+pymysql", username=self.mysql_user, password=self.mysql_password,
            host=self.mysql_host, port=self.mysql_port, database=self.mysql_database,
            query={"charset": "utf8mb4"},
        )
    jwt_secret: str = "change-me-in-env"  # overridden via env; never commit real secrets
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60
    cors_origins: str = "http://localhost:5173"
    llm_provider: str = "mock"  # mock | openai_compatible
    llm_api_key: str = ""
    llm_base_url: str = "https://api.openai.com/v1"
    llm_model: str = "gpt-4o-mini"
    return_window_days: int = 30
    seed_on_startup: bool = False


@lru_cache
def get_settings() -> Settings:
    return Settings()
