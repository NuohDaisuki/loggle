from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    # API 설정
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Git Commit Analyzer"
    
    # CORS 설정
    ALLOWED_ORIGINS: List[str] = ["*"]
    
    # LLM 설정
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    OPENAI_API_BASE: str = "https://gms.ssafy.io/gmsapi/api.openai.com/v1"
    
    # 작업 설정
    MAX_CONCURRENT_REQUESTS: int = 10
    MAX_COMMITS_PER_TASK: int = 50
    TASK_CLEANUP_HOURS: int = 24
    DAYS_TO_COLLECT: int = 3  # 항상 3일로 고정
    
    class Config:
        env_file = ".env"

settings = Settings()