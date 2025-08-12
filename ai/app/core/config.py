from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    # API 기본 설정
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Git Commit Analyzer"
    
    # CORS
    ALLOWED_ORIGINS: List[str] = ["*"]
    
    # LLM
    OPENAI_API_KEY: str
    OPENAI_API_BASE: str
    
    # GitHub/GitLab
    GITHUB_API_BASE: str = "https://api.github.com"
    GITLAB_API_BASE: str = "https://gitlab.com/api/v4"
    GITLAB_SSAFY_API_BASE: str = "https://lab.ssafy.com/api/v4"

    # 작업 설정
    MAX_CONCURRENT_REQUESTS: int = 10
    MAX_COMMITS_PER_TASK: int = 50
    DAYS_TO_COLLECT: int = 3

    class Config:
        env_file = ".env"

settings = Settings()
