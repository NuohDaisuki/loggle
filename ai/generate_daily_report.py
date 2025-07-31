import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
import time
from datetime import datetime
from collections import defaultdict


load_dotenv()


def load_config():
    with open("config.json", "r") as f:
        return json.load(f)

config = load_config()
INPUT_FILE = config["files"]["raw_commits"]
OUTPUT_FILE = "daily_reports.json"
MODEL_NAME = config["llm_model"]
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")


PROMPT_TEMPLATE = """
당신은 통찰력 있는 시니어 개발자이자 멘토입니다. 당신의 목표는 개발자가 자신의 작업을 깊이 있게 회고하고, 개인과 팀의 성장을 촉진하도록 돕는 것입니다.

아래는 개발자 '{author}'의 {date} 작업 요약입니다.

**[오늘의 주요 변경사항 요약]**
{change_summary}

**[주목할 만한 추가 컨텍스트]**
{additional_context}

**[당신의 임무]**
위 정보를 종합적으로 분석하여, 개발자의 성장을 도울 수 있는 회고 질문 4개를 JSON 형식으로 생성해주세요.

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

3.  **출력 형식**: 다른 설명 없이, 아래 명세에 맞는 JSON 객체만 반환해야 합니다.

**[JSON 출력 명세]**
{{
  "daily_summary": "오늘 하루의 작업을 2-3문장으로 요약합니다.",
  "questions": {{
    "decision_question": "생성된 질문 내용",
    "difficulty_question": "생성된 질문 내용",
    "improvement_question": "생성된 질문 내용",
    "(선택된 질문 유형)_question": "생성된 질문 내용"
  }}
}}
"""

def get_additional_context(records, author):
    """추가 컨텍스트를 분석하고 텍스트로 요약합니다."""
    context_lines = []
    total_comments = sum(r.get('comment_count', 0) for r in records)
    
    
    if total_comments > 3:
        context_lines.append(f"- 하루 동안의 커밋들에 총 {total_comments}개의 댓글이 달려, 활발한 논의가 있었습니다.")

    
    for r in records:
        committer_login = r.get('committer', {}).get('login') if r.get('committer') else None
        
        if committer_login and committer_login != author and committer_login.lower() != 'web-flow':
            context_lines.append(f"- 일부 작업은 동료 '{committer_login}'에 의해 최종 검토 및 머지되었습니다.")
            
    
    if records:
        most_changed_file = max(records, key=lambda r: r.get('stats', {}).get('total', 0))
        if most_changed_file:
            file_stats = most_changed_file.get('stats', {})
            context_lines.append(f"- 가장 큰 변경은 '{most_changed_file.get('new_file')}' 파일에서 발생했습니다. (총 {file_stats.get('total', 0)} 라인 변경)")

    return "\n".join(context_lines) if context_lines else "특별한 추가 컨텍스트는 없습니다."

def filter_and_summarize_changes(records):
    
    summary_lines = []
    filtered_records = []
    noise_keywords = ["lint", "format", "typo", "docs", "refactor", "chore"]
    noise_extensions = [".md", ".yml", ".yaml", ".json", ".lock"]
    for r in records:
        if any(keyword in r.get('subject', '').lower() for keyword in noise_keywords):
            continue
        if any(r.get('new_file', '').endswith(ext) for ext in noise_extensions):
            continue
        filtered_records.append(r)
    if not filtered_records:
        return None, None
    for r in filtered_records:
        status_map = {"added": "추가", "modified": "수정", "deleted": "삭제", "renamed": "이름 변경"}
        status = status_map.get(r['status'], r['status'])
        line = f"- {r['new_file']} ({status}): +{r['additions']} / -{r['deletions']} (커밋: {r['subject']})"
        summary_lines.append(line)
    return "\n".join(summary_lines), filtered_records[0].get('commit', '')

def get_daily_report_from_llm(date, author, change_summary, additional_context):
    """Gemini API를 호출하여 일일 회고 보고서를 생성합니다."""
    prompt = PROMPT_TEMPLATE.format(date=date, author=author, change_summary=change_summary, additional_context=additional_context)
    
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel(
            MODEL_NAME,
            generation_config=genai.types.GenerationConfig(response_mime_type="application/json")
        )
        response = model.generate_content(prompt)
        prompt_tokens = response.usage_metadata.prompt_token_count
        candidates_tokens = response.usage_metadata.candidates_token_count
        return json.loads(response.text), prompt_tokens, candidates_tokens
    except Exception as e:
        if "429" in str(e) or "resource_exhausted" in str(e).lower():
             print(f"  - API 할당량 초과 ({date}). 10초 후 재시도합니다.")
             time.sleep(10)
             return get_daily_report_from_llm(date, author, change_summary, additional_context)
        print(f"  - API 호출 또는 JSON 파싱 중 오류 발생 ({date}): {e}")
        return {"error": f"API 호출 또는 JSON 파싱 실패: {e}"}, 0, 0

def main():
    if not GEMINI_API_KEY:
        print("오류: GEMINI_API_KEY 환경 변수를 설정해주세요.")
        return

    if not os.path.exists(INPUT_FILE):
        print(f"오류: 입력 파일 '{INPUT_FILE}'을 찾을 수 없습니다.")
        return

    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        commit_data = json.load(f)

    daily_author_groups = defaultdict(list)
    for record in commit_data:
        date_str = datetime.fromisoformat(record['commit_date']).strftime('%Y-%m-%d')
        author_info = record.get('author') or {}
        author = author_info.get('login', 'Unknown')
        daily_author_groups[(date_str, author)].append(record)

    print(f"총 {len(commit_data)}개의 파일 변경사항을 {len(daily_author_groups)}개의 (날짜, 작성자) 그룹으로 분류했습니다.")
    
    all_reports = []
    for i, ((date, author), records) in enumerate(daily_author_groups.items()):
        print(f"({i+1}/{len(daily_author_groups)}) {date} ({author}) 작업 처리 중...")
        
        change_summary, representative_commit = filter_and_summarize_changes(records)
        
        if not change_summary:
            print("  - 의미 있는 변경사항이 없어 건너뜁니다.")
            continue

        
        additional_context = get_additional_context(records, author)

        
        report, prompt_tokens, candidates_tokens = get_daily_report_from_llm(date, author, change_summary, additional_context)
        
        if 'error' in report:
            print(f"  - 리포트 생성 실패: {report['error']}")
            continue
        
        report_data = {
            "date": date,
            "author": author,
            "representative_commit": representative_commit,
            "daily_summary": report.get("daily_summary"),
            "questions": report.get("questions"),
            "prompt_token_count": prompt_tokens,
            "candidates_token_count": candidates_tokens,
            "total_token_count": prompt_tokens + candidates_tokens,
            "change_details": records
        }
        all_reports.append(report_data)

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(all_reports, f, ensure_ascii=False, indent=2)

    print(f"\n완료! 생성된 일일 회고 리포트가 '{OUTPUT_FILE}'에 저장되었습니다.")

if __name__ == "__main__":
    main()