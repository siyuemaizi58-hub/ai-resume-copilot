from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # 开发环境默认使用 SQLite，生产环境改为 PostgreSQL
    # PostgreSQL: postgresql://postgres:postgres@localhost:5432/resume_copilot
    DATABASE_URL: str = "sqlite:///./resume_copilot.db"
    SILICONFLOW_API_KEY: str = ""
    SILICONFLOW_BASE_URL: str = "https://api.siliconflow.cn/v1"
    SILICONFLOW_MODEL: str = "deepseek-ai/DeepSeek-V3"

    class Config:
        env_file = ".env"


settings = Settings()
