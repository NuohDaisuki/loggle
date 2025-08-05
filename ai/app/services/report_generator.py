import os
import json
import time
import asyncio
from datetime import datetime
from collections import defaultdict
from dateutil import parser
from langchain_openai import ChatOpenAI
from typing import List, Dict, Any
from app.core.config import settings
from app.models.responses import CommitData 

class ReportGenerationError(Exception):
    """리포트 생성 관련 에러"""
    pass

class ReportGenerator:
    def __init__(self):
        # API 키
        self.openai_api_key = settings.OPENAI_API_KEY
        self.openai_api_base = settings.OPENAI_API_BASE


        if self.openai_api_key:
            # Langchain ChatOpenAI 모델 초기화
            self.llm = ChatOpenAI(
                # model="gpt-4o-mini",
                model="gpt-4.1-nano",
                temperature=0.7,
                base_url=self.openai_api_base,
                api_key=self.openai_api_key,
                max_tokens=2000
            )
        else:
            raise Exception("OPENAI_API_KEY가 설정되지 않았습니다.")
        
        # 문서 관련 수정 있을때 no_meaningful_changes만 기본값으로 처리 (제목, 태그, 요약만)
        # 실제 필터링되는 키워드: ["lint", "format", "typo", "docs", "chore"]
        self.no_meaningful_changes_config = {
            "title_template": "{period} 기간 코드/문서 정리 및 유지보수 작업",
            "summary": [
                "코드베이스 정리 및 관리", 
                "개발 환경 및 도구 개선"
            ],
            "tags": ["유지보수", "정리작업"],
            "questions": [
                {
                    "type": "context",
                    "question": "이번 작업에서 수정한 문서나 설정 파일은 어떤 상황을 개선하거나 반영하기 위한 것이었나요?",
                    "context_source": "작업 의도"
                },
                {
                    "type": "consistency",
                    "question": "이번 작업이 전체 프로젝트 구조나 설정의 일관성, 유지보수성을 개선하는 데 어떤 기여를 했다고 생각하시나요?",
                    "context_source": "일관성"
                }
            ]
        }

        # 프롬프트 템플릿 정의 (기존 코드와 동일)
        self.basic_info_prompt = """
당신은 통찰력 있는 시니어 개발자이자 멘토입니다. 당신의 목표는 개발자가 자신의 작업을 깊이 있게 회고하고, 개인과 팀의 성장을 촉진하도록 돕는 것입니다.

{date} 하루 동안 수행한 작업:
{change_summary}

아래 형식으로만 응답해주세요:

{{
  "title": "작업의 핵심을 한 줄로 표현한 제목",
  "summary": ["주요작업1", "주요작업2", "주요작업3"],
  "tags": ["기술스택", "작업유형", "기능영역"]
}}
"""

        self.questions_prompt = """
당신은 통찰력 있는 시니어 개발자이자 멘토입니다. 당신의 목표는 개발자가 자신의 작업을 깊이 있게 회고하고, 개인과 팀의 성장을 촉진하도록 돕는 것입니다.

{date} 하루 동안 수행한 작업:
{change_summary}

추가 컨텍스트:
{additional_context}

개발 일지를 위한 질문 3-4개를 JSON 형식으로 생성해주세요.
**[질문 생성 가이드라인]**
1.  **필수 질문 (3개)**: 아래 3가지 유형의 질문은 반드시 포함해주세요.
    -   `decision_question`: 여러 변경사항을 관통하는 핵심적인 '기술적 결정'에 대해 이유를 묻는 질문. (예: 왜 이 라이브러리를 선택했나요?)
    -   `difficulty_question`: 가장 '어려웠을 것 같은 부분'(예: 가장 많은 라인이 변경된 파일, 가장 많은 논의가 있었던 커밋)을 짚어내고, 어떻게 해결했는지 묻는 질문.
    -   `improvement_question`: 코드, 프로세스, 성능 관점에서 '미래 개선점'을 고민하게 만드는 질문.

2.  **선택 질문 (1개)**: **추가 컨텍스트**를 바탕으로, 아래 4가지 유형 중 오늘의 작업 내용과 가장 관련성이 높은 질문 하나를 **구체적인 데이터를 언급하며** 추가로 선택하여 생성해주세요.
    -   `teamwork_question`: (예: Committer가 다른 경우) "[Committer 이름]님이 최종 리뷰 및 머지를 진행하셨네요. 어떤 피드백이 가장 도움이 되었나요?"
    -   `learning_question`: (예: 새로운 파일이 많은 경우) "오늘 하루에만 5개의 새로운 파일을 생성하셨는데, 새로운 구조를 설계하면서 가장 크게 배운 점은 무엇인가요?"
    -   `product_question`: (예: 특정 기능 관련 파일들이 변경된 경우) "인증(Auth) 관련 파일을 여러 개 수정하셨는데, 이 변경이 사용자에게 어떤 가치를 제공할 것으로 기대하시나요?"
    -   `process_question`: (예: 댓글이 많은 커밋이 있는 경우) "특정 커밋에 5개 이상의 댓글이 달렸는데, 이런 논의를 더 효율적으로 진행할 방법이 있을까요?"

[
  {{
    "type": "decision",
    "question": "기술적 결정에 대한 질문",
    "context_source": "파일명.py: 실제 변경된 코드"
  }},
  {{
    "type": "difficulty", 
    "question": "어려웠던 부분에 대한 질문",
    "context_source": "파일명.js: 실제 변경된 코드"
  }},
  {{
    "type": "improvement",
    "question": "개선점에 대한 질문",
    "context_source": "파일명.py: 실제 변경된 코드"
  }}
]
"""

    def get_additional_context(self, records: List[CommitData]):
        """커밋 기록에서 추가적인 컨텍스트 정보를 추출하고 요약합니다."""
        context_lines = []
        
        # 전체 변경량 계산
        total_additions = sum(r.additions for r in records)
        total_deletions = sum(r.deletions for r in records)
        
        if total_additions + total_deletions > 500:
            context_lines.append(f"- 하루 동안 총 +{total_additions}/-{total_deletions} 라인의 대규모 변경이 있었습니다.")
        
        # 새로 추가된 파일 수 계산
        added_files = [r for r in records if r.status == 'added']
        if len(added_files) > 3:
            context_lines.append(f"- {len(added_files)}개의 새로운 파일을 생성하여 새로운 기능을 구현했습니다.")
        
        # 가장 큰 변경사항
        if records:
            most_changed_file = max(records, key=lambda r: r.additions + r.deletions) 
            if most_changed_file:
                total_changes = most_changed_file.additions + most_changed_file.deletions 
                if total_changes > 50:
                    context_lines.append(f"- 가장 큰 변경은 '{most_changed_file.new_file}' 파일에서 발생했습니다. (총 {total_changes} 라인 변경)")

        return "\n".join(context_lines) if context_lines else "특별한 추가 컨텍스트는 없습니다."

    def filter_and_summarize_changes(self, records: List[CommitData]):
        """노이즈 커밋을 필터링하고 의미있는 변경사항만 요약합니다."""
        summary_lines = []
        filtered_records = []
        noise_keywords = ["lint", "format", "typo", "docs", "chore"]
        noise_extensions = [".md", ".yml", ".yaml", ".json", ".lock"]

        for r in records:
            if any(keyword in r.message.lower() for keyword in noise_keywords):
                continue
            if any(r.new_file.endswith(ext) for ext in noise_extensions):
                continue
            filtered_records.append(r)

        if not filtered_records:
            return None
        
        # 코드 내용을 포함한 상세 요약 생성
        for r in filtered_records:
            status_map = {"added": "추가", "modified": "수정", "deleted": "삭제", "renamed": "이름 변경"}
            status = status_map.get(r.status, r.status)
            
            # 기본 정보
            line = f"- {r.new_file} ({status}): +{r.additions} / -{r.deletions} (커밋: {r.message})"
        
            # diff가 있으면 전체 diff 포함
            if r.diff: 
                line += f"\n    변경 코드:\n```diff\n{r.diff}\n```"
            
            summary_lines.append(line)

        return "\n".join(summary_lines) 

    async def get_basic_info_async(self, date, change_summary):
        """비동기로 제목, 요약, 태그를 한번에 생성합니다."""
        prompt = self.basic_info_prompt.format(date=date, change_summary=change_summary)
        # print("-----------------------")
        # print(prompt)
        # print("-----------------------")
        try:
            response = await asyncio.get_event_loop().run_in_executor(
                None, self.llm.invoke, prompt
            )
            response_text = response.content.strip()
            
            # JSON 블록 추출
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
                "title": result.get("title"),
                "summary": result.get("summary"),
                "tags": result.get("tags")
            }
        except Exception as e:
            print(f"  - 기본 정보 생성 실패: {e}")
            raise ReportGenerationError(f"기본 정보 생성 실패: {str(e)}")

    async def get_questions_async(self, date, change_summary, additional_context):
        """비동기로 회고 질문을 생성합니다."""
        prompt = self.questions_prompt.format(
            date=date, 
            change_summary=change_summary, 
            additional_context=additional_context
        )

        # print("-----------------------")
        # print(prompt)
        # print("-----------------------")
        
        try:
            response = await asyncio.get_event_loop().run_in_executor(
                None, self.llm.invoke, prompt
            )
            response_text = response.content.strip()
            
            # JSON 추출
            if "[" in response_text and "]" in response_text:
                json_start = response_text.find("[")
                json_end = response_text.rfind("]") + 1
                response_text = response_text[json_start:json_end]
            
            return json.loads(response_text)
        except Exception as e:
            print(f"  - 질문 생성 실패: {e}")
            raise ReportGenerationError(f"질문 생성 실패: {str(e)}")

    async def generate_report_async(self, date, change_summary, additional_context):
        """비동기로 리포트 구성요소를 2개 그룹으로 병렬 생성합니다."""
        print(f"    🚀 2개 그룹 작업을 병렬로 시작...")
        
        start_time = time.time()
        
        try:
            # 2개 그룹으로 병렬 실행
            # 그룹1: 기본 정보 (제목, 요약, 태그)
            # 그룹2: 질문
            basic_info_task = self.get_basic_info_async(date, change_summary)
            questions_task = self.get_questions_async(date, change_summary, additional_context)
            
            # 모든 작업 완료까지 대기
            basic_info, questions = await asyncio.gather(
                basic_info_task, questions_task,
                return_exceptions=True
            )

            if isinstance(basic_info, Exception):
                raise ReportGenerationError(f"기본 정보 생성 실패: {str(basic_info)}")
            if isinstance(questions, Exception):
                raise ReportGenerationError(f"질문 생성 실패: {str(questions)}")

            
            end_time = time.time()
            print(f"    ⚡ 병렬 처리 완료: {end_time - start_time:.2f}초")
            
            return {
                "title": basic_info["title"],
                "summary": basic_info["summary"],
                "questions": questions,
                "tags": basic_info["tags"]
            }
        except Exception as e:
            raise ReportGenerationError(f"리포트 생성 중 API 호출 실패: {str(e)}")

    def generate_no_meaningful_changes_report(self, period: str, commits_data: List[CommitData]):
        """의미있는 변경사항이 없을 때 기본값으로 리포트 생성 (GPT 호출 없음)"""
        print(f"  📝 노이즈 커밋들로 기본 리포트를 생성합니다...")
        
        # 모든 것을 기본값으로 처리 (GPT 호출 없음)
        config = self.no_meaningful_changes_config
       
        return {
            "period": period,
            "title": config["title_template"].format(period=period),
            "summary": config["summary"],
            "questions": config["questions"],  # 📍 고정된 범용 질문 2개
            "tags": config["tags"],
            "source_data": {
                "additional_context": "no_meaningful_changes : 모든 항목이 기본값으로 생성됨 (GPT 호출 없음)",
                "total_changes": len(commits_data),
                "filtered_changes": 0,
            }
        }
    
    def print_report_preview(self, report_data):
        """생성된 리포트의 미리보기를 콘솔에 출력합니다."""
        print(f"    📋 제목: {report_data.get('title', 'N/A')}")
        print(f"    📝 요약 항목 수: {len(report_data.get('summary', []))}")
        print(f"    ❓ 질문 수: {len(report_data.get('questions', []))}")
        print(f"    🏷️ 태그 수: {len(report_data.get('tags', []))}")

    async def generate_daily_reports(self, commits_data: List[CommitData]) -> Dict[str, Any]:
        """
        커밋 데이터에서 종합 리포트를 생성합니다.
        메인 비동기 처리 함수 - 특정 기간동안의 여러 커밋 데이터를 분석하여 구조화된 리포트 소스를 생성합니다.
        """

        # 전체 시작 시간 측정
        total_start_time = time.time()

        # 빈 데이터 = 에러
        if not commits_data:
            raise ReportGenerationError("커밋 데이터가 없습니다.")

        # 전체 기간 계산
        dates = [parser.parse(record.commit_date).date() for record in commits_data]
        start_date, end_date = min(dates), max(dates)
        
        if start_date == end_date:
            period = start_date.strftime('%Y-%m-%d')
        else:
            period = f"{start_date.strftime('%Y-%m-%d')} ~ {end_date.strftime('%Y-%m-%d')}"


        print(f"총 {len(commits_data)}개의 파일 변경사항으로 {period} 기간의 종합 리포트를 생성합니다.")
        
        change_summary = self.filter_and_summarize_changes(commits_data)

        # 의미있는 변경사항이 없는 경우 = 기본값 리포트 (GPT 호출 없음)
        if not change_summary:
            print("의미 있는 변경사항이 없어 기본 리포트를 생성합니다.")
            return self.generate_no_meaningful_changes_report(period, commits_data)
    
        additional_context = self.get_additional_context(commits_data)
      
        try:
            # 정상적인 리포트 생성 (모든 것을 GPT로)
            # 비동기로 리포트 생성
            report = await self.generate_report_async(period, change_summary, additional_context)
      
            # 하나의 종합 리포트 데이터 생성
            report_data = {
                "period": period,
                "title": report["title"],
                "summary": report["summary"],
                "questions": report["questions"],
                "tags": report["tags"],
                "source_data": {
                    "additional_context": additional_context,
                    "total_changes": len(commits_data),
                    "filtered_changes": len([r for r in commits_data if not any(keyword in r.message.lower() for keyword in ["lint", "format", "typo", "docs", "chore"])])
                }
            }
        
            # 리포트 미리보기 출력
            self.print_report_preview(report_data)
            
            total_end_time = time.time()
            total_duration = total_end_time - total_start_time
            
            print(f"\n🎉 완료! {period} 기간의 종합 리포트를 생성했습니다.")
            print(f"📊 실행 시간: {total_duration:.2f}초")

            return report_data  # 하나의 리포트만 반환
        
        except ReportGenerationError:
            # API 실패는 그대로 예외를 다시 발생시킴
            raise
        except Exception as e:
            # 예상치 못한 에러도 예외로 처리
            raise ReportGenerationError(f"예상치 못한 에러 발생: {str(e)}")