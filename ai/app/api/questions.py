from fastapi import APIRouter, HTTPException
from app.models.responses import QuestionResponse
from app.models.requests import QuestionGenerateRequest
from app.services.question_generator import question_generator, QuestionGenerationError

router = APIRouter(prefix="/api/v1", tags=["questions"])

@router.post("/generate-question", response_model=QuestionResponse)
async def generate_additional_question(request: QuestionGenerateRequest):
    """
    추가 질문 1개를 생성합니다.
    
    - **commits_data**: 커밋 데이터 리스트 (ReportGenerator와 동일한 형태)
    - **returns**: 생성된 추가 질문
    """
    try:
        result = await question_generator.generate_additional_question(request.commits_data)
        # result.question만 반환 (period, source_data 제거)
        return result["question"]
    except QuestionGenerationError as e:
        raise HTTPException(status_code=500, detail=f"질문 생성 실패: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 오류: {str(e)}")
