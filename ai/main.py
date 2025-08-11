from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import commits, reports, questions, blog_generator, retro_generator, extended_commits
from app.core.config import settings

app = FastAPI(
    title="Git Commit Analyzer",
    version="1.0.0",
    description="GitHub/GitLab 커밋 분석 및 일일 리포트 생성"
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API 라우터 등록
app.include_router(commits.router, prefix="/api/v1", tags=["commits"])
app.include_router(extended_commits.router, prefix="/api/v1", tags=["extended"])
app.include_router(reports.router, prefix="/api/v1", tags=["reports"])
app.include_router(questions.router, prefix="/api/v1", tags=["questions"])
app.include_router(blog_generator.router, prefix="/api/v1", tags=["markdown_blogs"])
app.include_router(retro_generator.router, prefix="/api/v1", tags=["retro"])

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)