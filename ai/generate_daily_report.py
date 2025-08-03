import os
import json
from dotenv import load_dotenv
import time
from datetime import datetime
from collections import defaultdict
from dateutil import parser
from langchain_openai import ChatOpenAI

load_dotenv()

def load_config():
    with open("config.json", "r") as f:
        return json.load(f)

config = load_config()
INPUT_FILE = config["files"]["raw_commits"]
OUTPUT_FILE = "daily_reports.json"
# API 키 (환경 변수에서 가져오기)
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY") or os.environ.get("GEMINI_API_KEY")

# GMS 엔드포인트 설정
OPENAI_API_BASE = "https://gms.ssafy.io/gmsapi/api.openai.com/v1"

# Langchain ChatOpenAI 모델 초기화
llm = ChatOpenAI(
    model="gpt-4o-mini",
    temperature=0.7,
    base_url=OPENAI_API_BASE,
    api_key=OPENAI_API_KEY,
    max_tokens=1000
)

PROMPT_TEMPLATE = """
당신은 통찰력 있는 시니어 개발자이자 멘토입니다. 당신의 목표는 개발자가 자신의 작업을 깊이 있게 회고하고, 개인과 팀의 성장을 촉진하도록 돕는 것입니다.

아래는 {date} 하루 동안 수행한 작업 요약입니다.

**[오늘의 주요 변경사항 요약]**
{change_summary}

**[주목할 만한 추가 컨텍스트]**
{additional_context}

**[당신의 임무]**
위 정보를 종합적으로 분석하여, 개발 회고를 위한 구조화된 리포트를 JSON 형식으로 생성해주세요.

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

**[출력 형식]**
다른 설명 없이, 아래 명세에 맞는 JSON 객체만 반환해야 합니다.

{{
  "title": "오늘 작업의 핵심을 한 줄로 표현한 제목",
  "summary": [
    "주요 작업 1에 대한 설명",
    "주요 작업 2에 대한 설명", 
    "주요 작업 3에 대한 설명"
  ],
  "questions": [
    {{
      "type": "decision",
      "question": "기술적 결정에 대한 질문",
      "context_source": "질문의 근거가 된 구체적인 변경사항이나 파일명"
    }},
    {{
      "type": "difficulty", 
      "question": "어려웠던 부분에 대한 질문",
      "context_source": "질문의 근거가 된 구체적인 변경사항이나 파일명"
    }},
    {{
      "type": "improvement",
      "question": "개선점에 대한 질문", 
      "context_source": "질문의 근거가 된 구체적인 변경사항이나 파일명"
    }},
    {{
      "type": "learning",
      "question": "학습이나 성장에 대한 질문",
      "context_source": "질문의 근거가 된 구체적인 변경사항이나 파일명"
    }}
  ],
  "tags": ["관련된", "기술", "스택", "또는", "주제", "태그들"]
}}

**[생성 가이드라인]**
- title: 오늘 작업의 핵심을 한 문장으로 요약
- summary: 3-5개의 주요 작업을 번호 없이 배열로 나열
- questions: 3-4개의 회고 질문 (각각 type과 context_source 포함)
- context_source: 질문이 어떤 구체적인 코드/파일 변경사항에서 나왔는지 명시
- tags: 사용된 기술, 기능 영역, 작업 유형 등 5-8개 태그
"""

def get_additional_context(records):
    """커밋 기록에서 추가적인 컨텍스트 정보를 추출하고 요약"""
    context_lines = []
    total_comments = sum(r.get('comment_count', 0) for r in records)
    
    if total_comments > 3:
        context_lines.append(f"- 하루 동안의 커밋들에 총 {total_comments}개의 댓글이 달려, 활발한 논의가 있었습니다.")

    for r in records:
        committer_login = r.get('committer', {}).get('login') if r.get('committer') else None
        
        if committer_login and committer_login.lower() != 'web-flow':
            context_lines.append(f"- 일부 작업은 동료 '{committer_login}'에 의해 최종 검토 및 머지되었습니다.")
            
    if records:
        most_changed_file = max(records, key=lambda r: r.get('stats', {}).get('total', 0))
        if most_changed_file:
            file_stats = most_changed_file.get('stats', {})
            context_lines.append(f"- 가장 큰 변경은 '{most_changed_file.get('new_file')}' 파일에서 발생했습니다. (총 {file_stats.get('total', 0)} 라인 변경)")

    return "\n".join(context_lines) if context_lines else "특별한 추가 컨텍스트는 없습니다."

def filter_and_summarize_changes(records):
    """불필요한 변경 기록(노이즈) 필터링, 중요한 커밋만 선별해서 요약 생성"""
    summary_lines = []
    filtered_records = []

    # 무시할 커밋 메시지 키워드 및 파일 확장자 정의
    noise_keywords = ["lint", "format", "typo", "docs", "refactor", "chore"]
    noise_extensions = [".md", ".yml", ".yaml", ".json", ".lock"]

    for r in records:
        # 커밋 메시지나 파일 확장자에 불필요한 항목이 있으면 제외
        if any(keyword in r.get('message', '').lower() for keyword in noise_keywords):
            continue
        if any(r.get('new_file', '').endswith(ext) for ext in noise_extensions):
            continue
        filtered_records.append(r)

    if not filtered_records:
        return None, None
    
    # 남은 레코드를 사람이 이해하기 쉬운 형식으로 요약
    for r in filtered_records:
        status_map = {"added": "추가", "modified": "수정", "deleted": "삭제", "renamed": "이름 변경"}
        status = status_map.get(r['status'], r['status'])
        line = f"- {r['new_file']} ({status}): +{r['additions']} / -{r['deletions']} (커밋: {r['message']})"
        summary_lines.append(line)

    # 요약 문자열과 대표 커밋 ID 반환
    return "\n".join(summary_lines), filtered_records[0].get('commit', '')


def get_daily_report_from_llm(date, change_summary, additional_context):
    """Langchain을 통해 GMS API를 호출하여 일일 회고 보고서를 생성합니다."""
    prompt = PROMPT_TEMPLATE.format(
        date=date, 
        change_summary=change_summary, 
        additional_context=additional_context
    )
    
    api_start_time = time.time()  # API 호출 시작 시간
    
    try:
        # Langchain을 통한 API 호출 - 직접 문자열 전달
        response = llm.invoke(prompt)
        
        api_end_time = time.time()  # API 호출 종료 시간
        api_duration = api_end_time - api_start_time
        
        print(f"    ⏱️ API 호출 시간: {api_duration:.2f}초")
        
        # 응답에서 텍스트 추출
        response_text = response.content.strip()
        
        # JSON 블록 추출 (```json으로 감싸져 있을 수 있음)
        if "```json" in response_text:
            json_start = response_text.find("```json") + 7
            json_end = response_text.find("```", json_start)
            response_text = response_text[json_start:json_end].strip()
        elif "```" in response_text:
            json_start = response_text.find("```") + 3
            json_end = response_text.rfind("```")
            if json_end > json_start:
                response_text = response_text[json_start:json_end].strip()
        
        # JSON 파싱
        try:
            parsed_response = json.loads(response_text)
        
        except json.JSONDecodeError as e:
            print(f"  - JSON 파싱 오류: {e}")
            print(f"  - 응답 텍스트: {response_text[:500]}...")
            return {"error": f"JSON 파싱 실패: {e}"}, 0, 0, api_duration
        
        # 토큰 사용량은 대략적으로 계산 (Langchain에서 직접 제공하지 않음)
        prompt_tokens = len(prompt.split()) * 1.3
        completion_tokens = len(response_text.split()) * 1.3
        
        return parsed_response, int(prompt_tokens), int(completion_tokens), api_duration
        
    except Exception as e:
        api_end_time = time.time()
        api_duration = api_end_time - api_start_time
        
        if "429" in str(e) or "rate_limit" in str(e).lower():
            print(f"  - API 할당량 초과 ({date}). 10초 후 재시도합니다.")
            time.sleep(10)
            return get_daily_report_from_llm(date, change_summary, additional_context)
        print(f"  - API 호출 또는 JSON 파싱 중 오류 발생 ({date}): {e}")
        return {"error": f"API 호출 또는 JSON 파싱 실패: {e}"}, 0, 0, api_duration


def print_report_preview(report_data):
    """생성된 리포트의 미리보기를 콘솔에 출력합니다."""
    print(f"    📋 제목: {report_data.get('title', 'N/A')}")
    print(f"    📝 요약 항목 수: {len(report_data.get('summary', []))}")
    print(f"    ❓ 질문 수: {len(report_data.get('questions', []))}")
    print(f"    🏷️ 태그 수: {len(report_data.get('tags', []))}")


def main():
    # 메인 실행 함수 - 일일 커밋 데이터를 분석하여 구조화된 회고 리포트를 생성
    if not OPENAI_API_KEY:
        print("오류: OPENAI_API_KEY 환경 변수를 설정해주세요.")
        return

    print(f"GMS 엔드포인트 사용: {OPENAI_API_BASE}")

    if not os.path.exists(INPUT_FILE):
        print(f"오류: 입력 파일 '{INPUT_FILE}'을 찾을 수 없습니다.")
        return

    # 전체 시작 시간 측정
    total_start_time = time.time()

    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        commit_data = json.load(f)

    # author 없이 날짜별로만 그룹화
    daily_groups = defaultdict(list)
    for record in commit_data:
        date_str = parser.parse(record['commit_date']).strftime('%Y-%m-%d')
        daily_groups[date_str].append(record)

    print(f"총 {len(commit_data)}개의 파일 변경사항을 {len(daily_groups)}일치로 그룹화했습니다.")
    
    all_reports = []
    total_api_time = 0
    successful_reports = 0

    for i, (date, records) in enumerate(daily_groups.items()):
        print(f"({i+1}/{len(daily_groups)}) {date} 작업 처리 중...")
        
        change_summary, representative_commit = filter_and_summarize_changes(records)
        
        if not change_summary:
            print("  - 의미 있는 변경사항이 없어 건너뜁니다.")
            continue

        additional_context = get_additional_context(records)
        
        report, prompt_tokens, candidates_tokens, api_duration = get_daily_report_from_llm(date, change_summary, additional_context)
        total_api_time += api_duration

        if 'error' in report:
            print(f"  - 리포트 생성 실패: {report['error']}")
            continue
        
        successful_reports += 1
        
        report_data = {
            "date": date,
            "representative_commit": representative_commit,
            "title": report.get("title", ""),
            "summary": report.get("summary", []),
            "questions": report.get("questions", []),
            "tags": report.get("tags", []),
            "metadata": {
                "prompt_token_count": prompt_tokens,
                "candidates_token_count": candidates_tokens,
                "total_token_count": prompt_tokens + candidates_tokens,
                "api_duration_seconds": round(api_duration, 2)
            },
            "source_data": {
                # "change_summary": change_summary,
                "additional_context": additional_context,
                "total_changes": len(records),
                "filtered_changes": len([r for r in records if not any(keyword in r.get('message', '').lower() for keyword in ["lint", "format", "typo", "docs", "refactor", "chore"])])
            }
        }
        # 리포트 미리보기 출력
        print_report_preview(report_data)

        all_reports.append(report_data)

    # 결과 저장
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(all_reports, f, ensure_ascii=False, indent=2)

    # 전체 시간 측정 완료
    total_end_time = time.time()
    total_duration = total_end_time - total_start_time

    print(f"\n🎉 완료! 생성된 일일 회고 리포트가 '{OUTPUT_FILE}'에 저장되었습니다.")
    print(f"📊 실행 통계:")
    print(f"   - 전체 실행 시간: {total_duration:.2f}초")
    print(f"   - API 호출 총 시간: {total_api_time:.2f}초")
    print(f"   - 성공한 리포트: {successful_reports}개")
    if successful_reports > 0:
        print(f"   - 평균 API 호출 시간: {total_api_time/successful_reports:.2f}초/리포트")

if __name__ == "__main__":
    main()