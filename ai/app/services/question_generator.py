import os
import json
import asyncio
from langchain_openai import ChatOpenAI
from typing import List, Dict, Any
from app.core.config import settings
from app.models.responses import CommitData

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
당신은 통찰력 있는 시니어 개발자이자 멘토입니다. 개발자의 성장과 깊은 회고를 돕는 것이 목표입니다.

다음은 개발자가 수행한 커밋들입니다:
{commits_info}

위 커밋들을 분석해서 개발자가 깊이 있게 회고할 수 있는 **질문 1개**를 생성해주세요.

**[질문 생성 가이드라인]**
- 구체적인 파일명이나 코드를 언급하여 실제적인 질문 만들기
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

    def has_meaningful_changes(self, records: List[CommitData]) -> bool:
        """의미있는 변경사항이 있는지 확인"""
        noise_keywords = ["lint", "format", "typo", "docs", "chore"]
        noise_extensions = [".md", ".yml", ".yaml", ".json", ".lock"]

        for r in records:
            # 노이즈가 아닌 커밋이 하나라도 있으면 True
            if not any(keyword in r.message.lower() for keyword in noise_keywords):
                if not any(r.new_file.endswith(ext) for ext in noise_extensions):
                    return True
        return False

    def create_commits_info(self, records: List[CommitData]) -> str:
        """GPT용 커밋 정보 생성"""
        commits_info = []
        
        # 의미있는 커밋들만 선별
        meaningful_commits = []
        noise_keywords = ["lint", "format", "typo", "docs", "chore"]
        noise_extensions = [".md", ".yml", ".yaml", ".json", ".lock"]
        
        for r in records:
            if any(keyword in r.message.lower() for keyword in noise_keywords):
                continue
            if any(r.new_file.endswith(ext) for ext in noise_extensions):
                continue
            meaningful_commits.append(r)
        
        # 모든 의미있는 커밋 처리
        for r in meaningful_commits:
            status_map = {"added": "새로 추가", "modified": "수정", "deleted": "삭제", "renamed": "이름 변경"}
            status = status_map.get(r.status, r.status)
            
            commit_info = f"- 파일: {r.new_file} ({status})"
            commit_info += f"\n  커밋 메시지: {r.message}"
            commit_info += f"\n  변경량: +{r.additions}/-{r.deletions}"
            
            # 상태별로 다른 데이터 포함
            if r.status == "added":
                # 새로 추가된 파일: new_contents 사용
                if r.new_contents and len(r.new_contents) < 800:
                    commit_info += f"\n  새로 추가된 코드:\n{r.new_contents}"
            elif r.status == "modified":
                # 수정된 파일: diff 사용 (변경 내용)
                if r.diff and len(r.diff) < 800:
                    commit_info += f"\n  변경 내용:\n{r.diff}"
            elif r.status == "renamed":
                # 이름 변경된 파일: 이전 이름도 포함
                commit_info += f"\n  이전 파일명: {r.old_file}"
                if r.diff and len(r.diff) < 800:
                    commit_info += f"\n  변경 내용:\n{r.diff}"
            # deleted는 이미 필터링에서 제외됨
            
            commits_info.append(commit_info)
        
        return "\n\n".join(commits_info) if commits_info else "코드 정리 작업"


    async def generate_question_async(self, commits_info: str):
        """비동기로 질문을 생성합니다."""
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

    async def generate_additional_question(self, commits_data: List[CommitData]) -> Dict[str, Any]:
        """
        커밋 데이터를 바탕으로 추가 질문 1개를 생성합니다.
        """
        
        # 빈 데이터 체크
        if not commits_data:
            raise QuestionGenerationError("커밋 데이터가 없습니다.")

        print(f"총 {len(commits_data)}개의 파일 변경사항으로 추가 질문을 생성합니다.")
        
        # 의미있는 변경사항이 있는지 확인
        if not self.has_meaningful_changes(commits_data):
            print("의미 있는 변경사항이 없어 기본 질문을 선택합니다.")
            import random
            selected_question = random.choice(self.fallback_questions)
            return {"question": selected_question}

        # 의미있는 커밋이 있는 경우 GPT로 생성
        try:
            commits_info = self.create_commits_info(commits_data)
            question = await self.generate_question_async(commits_info)
            return {"question": question}
            
        except QuestionGenerationError:
            raise
        except Exception as e:
            raise QuestionGenerationError(f"예상치 못한 에러 발생: {str(e)}")

# QuestionGenerator 인스턴스 생성
question_generator = QuestionGenerator()