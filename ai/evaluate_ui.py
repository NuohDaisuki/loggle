
import streamlit as st
import json
import pandas as pd
import os
from datetime import datetime

def load_config():
    with open("config.json", "r") as f:
        return json.load(f)

config = load_config()
INPUT_FILE = "daily_reports.json" # 새로운 입력 파일
OUTPUT_CSV = config["files"]["evaluations"]

st.set_page_config(layout="wide", page_title="AI 일일 회고 리포트 평가")

@st.cache_data
def load_data(file_path):
    if not os.path.exists(file_path):
        st.error(f"오류: 입력 파일 '{file_path}'을 찾을 수 없습니다. 먼저 `generate_daily_report.py`를 실행해주세요.")
        return []
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError:
        st.error(f"오류: '{file_path}' 파일이 올바른 JSON 형식이 아닙니다.")
        return []

def initialize_state(total_items):
    if 'current_index' not in st.session_state:
        st.session_state.current_index = 0
    if 'evaluations' not in st.session_state:
        st.session_state.evaluations = {}

def get_additional_context(records, author):
    context_lines = []
    total_comments = sum(r.get('comment_count', 0) for r in records)
    if total_comments > 3:
        context_lines.append(f"- 하루 동안의 커밋들에 총 {total_comments}개의 댓글이 달려, 활발한 논의가 있었습니다.")
    for r in records:
        committer_login = r.get('committer', {}).get('login') if r.get('committer') else None
        if committer_login and committer_login != author:
            context_lines.append(f"- 일부 작업은 동료 '{committer_login}'에 의해 최종 검토 및 머지되었습니다.")
            break
    if records:
        most_changed_file = max(records, key=lambda r: r.get('stats', {}).get('total', 0))
        if most_changed_file:
            file_stats = most_changed_file.get('stats', {})
            context_lines.append(f"- 가장 큰 변경은 '{most_changed_file.get('new_file')}' 파일에서 발생했습니다. (총 {file_stats.get('total', 0)} 라인 변경)")
    return "\n".join(context_lines) if context_lines else "특별한 추가 컨텍스트는 없습니다."


records = load_data(INPUT_FILE)
if not records:
    st.stop()

initialize_state(len(records))

st.sidebar.title("평가 도구")

evaluated_count = len(st.session_state.evaluations)
st.sidebar.progress(evaluated_count / len(records) if records else 0, 
                    text=f"평가 진행률: {evaluated_count}/{len(records)}")
st.sidebar.metric("평가 완료 리포트", f"{evaluated_count} / {len(records)}")

new_index = st.sidebar.number_input(
    "리포트 번호로 이동", min_value=1, max_value=len(records), 
    value=st.session_state.current_index + 1
) - 1

if new_index != st.session_state.current_index:
    st.session_state.current_index = new_index
    st.rerun()

col1, col2 = st.sidebar.columns(2)
if col1.button("◀ 이전"):
    if st.session_state.current_index > 0:
        st.session_state.current_index -= 1
        st.rerun()

if col2.button("다음 ▶"):
    if st.session_state.current_index < len(records) - 1:
        st.session_state.current_index += 1
        st.rerun()

if st.sidebar.button("평가 결과 CSV로 저장", type="primary"):
    if st.session_state.evaluations:
        all_evals = []
        for record_idx_str, questions_eval in st.session_state.evaluations.items():
            record_idx = int(record_idx_str)
            original_record = records[record_idx]
            for q_type, q_eval in questions_eval.items():
                all_evals.append({
                    "date": original_record.get('date'),
                    "author": original_record.get('author'),
                    "question_type": q_type,
                    "question_text": original_record.get('questions', {}).get(q_type),
                    "specificity": q_eval['ratings']['구체성'],
                    "practicality": q_eval['ratings']['실용성'],
                    "reflection_quality": q_eval['ratings']['회고유도성'],
                    "answerability": q_eval['ratings']['답변가능성'],
                    "problems": ",".join(q_eval['problems']),
                    "improvement_suggestion": q_eval['suggestion'],
                    "evaluator_time": datetime.now().isoformat()
                })
        df = pd.DataFrame(all_evals)
        df.to_csv(OUTPUT_CSV, index=False, encoding='utf-8-sig')
        st.sidebar.success(f"'{OUTPUT_CSV}' 파일에 저장되었습니다!")
    else:
        st.sidebar.warning("평가된 항목이 없습니다.")

st.title("🤖 AI 일일 회고 리포트 품질 평가")

record = records[st.session_state.current_index]
record_id = str(st.session_state.current_index)

context_col, eval_col = st.columns([1, 1.5])

with context_col:
    st.header(f"{record.get('date')} ({record.get('author')}) 작업")
    st.info(f"**AI 요약:** {record.get('daily_summary', 'N/A')}")

    st.markdown("**AI가 참고한 추가 컨텍스트:**")
    author = record.get('author', 'Unknown')
    additional_context = get_additional_context(record.get('change_details', []), author)
    st.code(additional_context, language="text")
    
    with st.expander("이날의 주요 변경사항 상세보기"):
        for change in record.get('change_details', []):
            st.markdown(f"- **{change['new_file']}** (`{change['status']}`): +{change['additions']} / -{change['deletions']}")
            st.caption(f"  커밋: {change['subject']}")

with eval_col:
    st.header("생성된 회고 질문 평가")
    
    questions = record.get('questions', {})
    if not questions or not isinstance(questions, dict):
        st.warning("이 리포트에 대한 질문 데이터가 없습니다.")
        st.stop()

    if record_id not in st.session_state.evaluations:
        st.session_state.evaluations[record_id] = {}

    for q_type, q_text in questions.items():
        st.subheader(f"{q_type.replace('_', ' ').title()}", divider='rainbow')
        st.markdown(f"> {q_text}")
        
        if q_type not in st.session_state.evaluations[record_id]:
            st.session_state.evaluations[record_id][q_type] = {
                'ratings': {'구체성': 3, '실용성': 3, '회고유도성': 3, '답변가능성': 3},
                'problems': [],
                'suggestion': ''
            }
        
        current_eval = st.session_state.evaluations[record_id][q_type]

        rating_cols = st.columns(4)
        rating_criteria = ['구체성', '실용성', '회고유도성', '답변가능성']
        for i, criterion in enumerate(rating_criteria):
            with rating_cols[i]:
                current_eval['ratings'][criterion] = st.slider(criterion, 1, 5, current_eval['ratings'][criterion], key=f"rating_{record_id}_{q_type}_{criterion}")

        problem_options = ['너무 추상적임', '답변하기 어려움', '다른 질문과 중복됨', '맥락과 무관함']
        current_eval['problems'] = st.multiselect("문제점 (다중 선택 가능)", options=problem_options, default=current_eval['problems'], key=f"problem_{record_id}_{q_type}")
        current_eval['suggestion'] = st.text_area("개선 제안", value=current_eval['suggestion'], key=f"suggestion_{record_id}_{q_type}")

