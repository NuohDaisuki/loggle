import streamlit as st
import json
import os

REPORTS_FILE = 'daily_reports.json'

st.set_page_config(layout="wide", page_title="Daily Retrospection Reports")

st.title("일일 회고 리포트 뷰어")

if not os.path.exists(REPORTS_FILE):
    st.warning(f"리포트 파일 '{REPORTS_FILE}'을 찾을 수 없습니다. 먼저 리포트를 생성해주세요.")
else:
    with open(REPORTS_FILE, 'r', encoding='utf-8') as f:
        reports = json.load(f)

    if not reports:
        st.info("생성된 리포트가 없습니다.")
    else:
        reports.sort(key=lambda x: x.get('date', ''), reverse=True)

        for i, report in enumerate(reports):
            date = report.get('date', 'N/A')
            author = report.get('author', 'N/A')
            daily_summary = report.get('daily_summary', '요약 없음')
            questions = report.get('questions', {})
            prompt_tokens = report.get('prompt_token_count', 0)
            candidates_tokens = report.get('candidates_token_count', 0)
            total_tokens = report.get('total_token_count', 0)

            st.header(f"{date} - {author}")
            st.subheader("오늘의 주요 변경사항 요약")
            st.write(daily_summary)

            st.subheader("회고 질문")
            if questions:
                question_type_map = {
                    "decision_question": "기술적 결정 질문",
                    "difficulty_question": "어려웠던 점 질문",
                    "improvement_question": "개선점 질문",
                    "teamwork_question": "협업 질문",
                    "learning_question": "학습 질문",
                    "product_question": "제품 관점 질문",
                    "process_question": "프로세스 질문",
                }
                                
                for q_type, question_text in questions.items():
                    display_q_type = question_type_map.get(q_type, q_type.replace('_', ' ').title())
                    st.markdown(f"**<span style=\"color: #2E86C1;\">{display_q_type}</span>**", unsafe_allow_html=True)
                    st.write(f"> {question_text}")
            else:
                st.info("생성된 질문이 없습니다.")

            st.subheader("토큰 사용량")
            st.markdown(f"- 프롬프트 토큰: `{prompt_tokens}`")
            st.markdown(f"- 응답 토큰: `{candidates_tokens}`")
            st.markdown(f"- 총 토큰: `{total_tokens}`")

            st.markdown("---")

st.sidebar.header("사용법")
st.sidebar.info(
    "1. `collect_commits.py` 실행하여 커밋 데이터 수집"
    "2. `summarize_changes.py` 실행하여 일일 요약 생성"
    "3. `generate_daily_report.py` 실행하여 회고 리포트 생성"
    "4. `streamlit run view_reports.py` 명령어로 이 뷰어 실행"
)