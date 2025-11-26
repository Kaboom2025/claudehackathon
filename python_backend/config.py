import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application configuration from environment variables"""

    # Database
    database_url: str = os.getenv("DATABASE_URL", "postgresql://user:password@localhost/resume_optimizer")

    # API
    api_host: str = os.getenv("API_HOST", "0.0.0.0")
    api_port: int = int(os.getenv("API_PORT", 8000))

    # Claude API
    anthropic_api_key: str = os.getenv("ANTHROPIC_API_KEY", "")
    anthropic_model: str = "claude-haiku-4-5-20251001"

    # LaTeX
    max_compile_attempts: int = 5
    latex_temp_dir: str = "/tmp/latex_temp"

    # Environment
    environment: str = os.getenv("ENVIRONMENT", "development")

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
