import os
import json
import asyncio
from langchain_openai import ChatOpenAI
from typing import List, Dict, Any
from app.core.config import settings
from app.models.responses import CommitData
import random

class QuestionGenerationError(Exception):
    """질문 생성 관련 에러"""
    pass

class QuestionGenerator:
    def __init__(self):
        # API 키
        self.openai_api_key = settings.OPENAI_API_KEY
        self.openai_api_base = settings.OPENAI_API_BASE

        if self.openai_api_key:
            # Langchain ChatOpenAI 모델 초기화
            self.llm = ChatOpenAI(
                model="gpt-4o-mini",
                temperature=0.7,  # 질문 생성은 좀 더 창의적으로
                base_url=self.openai_api_base,
                api_key=self.openai_api_key,
                max_tokens=400   # 질문 하나만 생성
            )
        else:
            raise Exception("OPENAI_API_KEY가 설정되지 않았습니다.")
        
        # 추가 질문 생성 프롬프트
        self.question_prompt = """
 당신은 커밋 전체 흐름에서 개발자의 의도와 구조적 변화까지 파악하는 통찰력 있는 시니어 개발자입니다.
 개발자의 성장과 깊은 회고를 돕는 것이 목표입니다.

다음은 개발자가 수행한 커밋들입니다:
{commits_info}

위 커밋들을 분석해서 개발자가 깊이 있게 회고할 수 있는 **질문 1개**를 생성해주세요.

**[질문 생성 가이드라인]**
- 구체적인 파일이나 코드도 고려하되, 여러 커밋의 흐름이나 구조 변화, 개발자의 의도 등을 포괄한 질문 만들기
- 깊이 있는 사고를 유도하는 질문
- 기술적 결정, 어려움, 학습, 개선점 등 다양한 관점 활용

JSON 형식으로 응답해주세요:
{{
  "type": "질문_유형",
  "question": "구체적이고 통찰력 있는 질문",
  "context_source": "관련 파일이나 코드 영역"
}}
"""

        # 노이즈 커밋용 미리 정의된 질문들
        self.fallback_questions = [
            {
                "type": "reflection",
                "question": "이런 정리 작업들을 통해 프로젝트의 어떤 부분이 가장 개선되었다고 느끼시나요?",
                "context_source": "전체 정리 작업"
            },
            {
                "type": "future_planning",
                "question": "이번 정리 작업이 향후 새로운 팀원이 프로젝트에 합류할 때 어떤 도움이 될 것 같나요?",
                "context_source": "프로젝트 온보딩"
            }
        ]

    async def is_noise_commit(self, record: CommitData) -> bool:
        """노이즈 커밋인지 판단"""
        noise_keywords = ["lint", "format", "typo", "docs"]
        noise_extensions = [".md", ".yml", ".yaml", ".json", ".lock"]

        if any(keyword in record.message.lower() for keyword in noise_keywords):
            return True

        if any(record.newFile.endswith(ext) for ext in noise_extensions):
            return True

        return False

    async def format_commit_info(self, record: CommitData) -> str:
        """커밋 하나의 상세 정보 생성"""
        status_map = {
            "added": "새로 추가",
            "modified": "수정",
            "deleted": "삭제",
            "removed": "삭제", 
            "renamed": "이름 변경"
        }
        status = status_map.get(record.status, record.status)

        info = f"- 파일: {record.newFile} ({status})"
        info += f"\n  커밋 메시지: {record.message}"
        info += f"  이 파일의 diff 정보 : {record.diff}"

        return info
    
    async def format_commits_info(self, records: List[CommitData]) -> str:
        """GPT용 커밋 정보 생성"""
        # 의미있는 커밋들만 선별
        noise_flags = await asyncio.gather(*(self.is_noise_commit(r) for r in records))
        meaningful = [r for r, is_noise in zip(records, noise_flags) if not is_noise]
            # zip(records, noise_flags) → 두 리스트를 묶어서 (record, 노이즈 여부) 쌍으로 만듦
            # if not is_noise → 노이즈가 아닌 커밋만 추림
        if not meaningful:
            return "코드 정리 작업"
        
        # 정보 리스트 만들기
        formatted_list = await asyncio.gather(
            *(self.format_commit_info(r) for r in meaningful)
        )
        return "\n\n".join(formatted_list)


    async def generate_question_from_gpt(self, commits_info: str) -> Dict[str, Any]:
        """GPT로부터 질문 생성"""
        prompt = self.question_prompt.format(commits_info=commits_info)
        
        try:
            response = await asyncio.get_event_loop().run_in_executor(
                None, self.llm.invoke, prompt
            )
            response_text = response.content.strip()
            
            # JSON 추출
            if "```json" in response_text:
                json_start = response_text.find("```json") + 7
                json_end = response_text.find("```", json_start)
                response_text = response_text[json_start:json_end].strip()
            elif "{" in response_text and "}" in response_text:
                json_start = response_text.find("{")
                json_end = response_text.rfind("}") + 1
                response_text = response_text[json_start:json_end]
            
            result = json.loads(response_text)
            
            return {
                "type": result.get("type"),
                "question": result.get("question"),
                "context_source": result.get("context_source")
            }
            
        except Exception as e:
            print(f"질문 생성 실패: {e}")
            raise QuestionGenerationError(f"질문 생성 실패: {str(e)}")

    def get_fallback_question(self) -> Dict[str, Any]:
        """기본 질문 반환"""
        return random.choice(self.fallback_questions)
    
    async def generate_additional_question(self, commitsData: List[CommitData]) -> Dict[str, Any]:
        """
        커밋 데이터를 바탕으로 추가 질문 1개를 생성합니다.
        """
        
        # 빈 데이터 체크
        if not commitsData:
            raise QuestionGenerationError("커밋 데이터가 없습니다.")

        print(f"총 {len(commitsData)}개의 파일 변경사항으로 추가 질문을 생성합니다.")
        
        commits_info = await self.format_commits_info(commitsData)

        if commits_info == "코드 정리 작업":
            print("의미 있는 변경사항이 없어 기본 질문을 선택합니다.")
            return {"question": self.get_fallback_question()}

        try:
            question = await self.generate_question_from_gpt(commits_info)
            return {"question": question}
        except QuestionGenerationError:
            raise
        except Exception as e:
            raise QuestionGenerationError(f"예상치 못한 에러 발생: {str(e)}")

# QuestionGenerator 인스턴스 생성
question_generator = QuestionGenerator()