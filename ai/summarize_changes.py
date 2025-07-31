import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
import time
from datetime import datetime
from collections import defaultdict

# .env 파일에서 환경 변수 로드
load_dotenv()

# --- 설정 ---
# 입력 파일
INPUT_FILE = "commits_data.json"
# 결과물을 저장할 파일명
OUTPUT_FILE = "daily_summaries.json"
# Google Gemini API 키 (환경 변수에서 가져오기)
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
# 사용할 Gemini 모델
MODEL_NAME = "gemini-2.5-flash"

# --- 프롬프트 템플릿 ---
PROMPT_TEMPLATE = """
아래는 {date} 하루 동안 한 명의 개발자가 수행한 코드 변경사항들의 요약입니다.

총 {commit_count}개의 커밋에서 {file_change_count}개의 파일 변경이 있었습니다.
주요 변경사항은 다음과 같습니다:

{changes_details}

이 변경사항들을 종합하여, 오늘 하루 동안 달성한 주요 기능 개발 진척 사항을 사용자 또는 비즈니스 관점에서 2-3문장으로 요약해주세요.

- 개별 커밋의 기술적 구현 내용보다는, 전체 변경사항이 의미하는 바를 종합적으로 설명해주세요.
- 예: "사용자 프로필 페이지에 새로운 편집 기능을 추가하고, 기존 인증 시스템의 보안을 강화했습니다."
- 전체적으로 큰 의미가 없는 자잘한 수정(오타, 포매팅 등)만 있다면 "코드 정리 및 리팩토링 수행" 이라고만 응답해주세요.
- 다른 설명 없이, 최종 요약 문장만 간결하게 반환해주세요.
"""


def format_change_details(records):
    """일일 변경사항을 프롬프트에 넣기 좋은 형태로 포맷팅합니다."""
    formatted_strings = []
    for record in records:
        # 내용이 너무 길면 API 호출에 문제가 될 수 있으므로 일부만 표시
        old_c = record.get("old_contents", "")[:200]
        new_c = record.get("new_contents", "")[:200]

        if record["status"] == "added":
            details = f"- 파일 추가: {record['new_file']}\n  - 커밋 메시지: {record['subject']}\n  - 추가된 코드 일부: ...{new_c}..."
        elif record["status"] == "deleted":
            details = f"- 파일 삭제: {record['old_file']}\n  - 커밋 메시지: {record['subject']}"
        else:
            details = f"- 파일 수정: {record['new_file']}\n  - 커밋 메시지: {record['subject']}\n  - 변경 전 코드 일부: ...{old_c}...\n  - 변경 후 코드 일부: ...{new_c}..."
        formatted_strings.append(details)

    # 너무 많은 변경사항이 프롬프트를 채우지 않도록 10개로 제한
    return "\n".join(formatted_strings[:10])


def get_daily_summary_from_llm(date, records):
    """Gemini API를 호출하여 일일 변경사항 요약을 생성합니다."""

    changes_details = format_change_details(records)
    commit_count = len(set(r["commit"] for r in records))

    prompt = PROMPT_TEMPLATE.format(
        date=date,
        commit_count=commit_count,
        file_change_count=len(records),
        changes_details=changes_details,
    )

    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel(MODEL_NAME)
        response = model.generate_content(prompt)

        if response.prompt_feedback.block_reason:
            reason = response.prompt_feedback.block_reason
            return f"요약 생성 실패: 프롬프트가 차단되었습니다 (이유: {reason})", 0, 0

        summary = response.text.strip()
        prompt_tokens = response.usage_metadata.prompt_token_count
        candidates_tokens = response.usage_metadata.candidates_token_count
        return summary, prompt_tokens, candidates_tokens
    except Exception as e:
        if "429" in str(e) or "resource_exhausted" in str(e).lower():
            print(f"  - API 할당량 초과 또는 속도 제한 ({date}). 10초 후 재시도합니다.")
            time.sleep(10)
            return get_daily_summary_from_llm(date, records)
        print(f"  - API 호출 중 오류 발생 ({date}): {e}")
        return f"요약 생성 실패: {e}", 0, 0


def main():
    """메인 실행 함수"""
    if not GEMINI_API_KEY:
        print("오류: GEMINI_API_KEY 환경 변수를 설정해주세요.")
        return

    if not os.path.exists(INPUT_FILE):
        print(f"오류: 입력 파일 '{INPUT_FILE}'을 찾을 수 없습니다.")
        return

    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        commit_data = json.load(f)

    # 1. 날짜별로 데이터 그룹화
    daily_groups = defaultdict(list)
    for record in commit_data:
        # commit_date (ISO 8601)를 날짜(YYYY-MM-DD)로 변환
        date_str = datetime.fromisoformat(record["commit_date"]).strftime("%Y-%m-%d")
        daily_groups[date_str].append(record)

    print(
        f"총 {len(commit_data)}개의 파일 변경사항을 {len(daily_groups)}일치로 그룹화했습니다."
    )
    print(f"일일 요약 생성을 시작합니다. (모델: {MODEL_NAME})")

    # 2. 날짜순으로 정렬하여 처리
    sorted_dates = sorted(daily_groups.keys())

    daily_summaries = []
    for i, date in enumerate(sorted_dates):
        records = daily_groups[date]
        print(
            f"({i+1}/{len(sorted_dates)}) {date} 요약 생성 중... ({len(records)}개 변경사항)"
        )

        summary, prompt_tokens, candidates_tokens = get_daily_summary_from_llm(date, records)

        daily_summary_data = {
            "date": date,
            "summary": summary,
            "commit_count": len(set(r["commit"] for r in records)),
            "file_change_count": len(records),
            "prompt_token_count": prompt_tokens,
            "candidates_token_count": candidates_tokens,
            "total_token_count": prompt_tokens + candidates_tokens,
            "details": records,  # 원본 데이터 포함
        }
        daily_summaries.append(daily_summary_data)

    # 3. 결과를 JSON 파일로 저장
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(daily_summaries, f, ensure_ascii=False, indent=2)

    print(f"\n완료! 일일 요약 데이터가 '{OUTPUT_FILE}'에 저장되었습니다.")


if __name__ == "__main__":
    main()
