from fastapi import APIRouter, HTTPException
from app.models.requests import BlogGenerateRequest
from app.services.blog_generator import BlogGenerator

router = APIRouter()

@router.post("/generate-blog")
async def generate_blog(request: BlogGenerateRequest):
    """
    여러 개발일지를 기반으로 블로그용 마크다운 콘텐츠를 생성합니다.
    """
    try:
        generator = BlogGenerator()
        markdown = await generator.generate_blog_markdown(request.devlogs)
        return {"blogMarkdown": markdown}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"블로그 생성 실패: {str(e)}")
