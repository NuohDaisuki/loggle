# AI-Powered Retrospective Partner

이 프로젝트는 GitHub 레포지토리의 최근 커밋 내역을 분석하여, 개발자의 성장을 돕는 회고 질문을 자동으로 생성하고 이를 평가하는 도구입니다.

## 주요 기능

1.  **커밋 데이터 수집**: 특정 GitHub 레포지토리에서 지정된 기간 동안의 커밋 데이터를 수집합니다.
2.  **AI 인사이트 생성**: 수집된 각 파일 변경 사항에 대해 Google Gemini API를 사용하여 아래 내용을 생성합니다.
    -   **변경 요약**: 사용자/비즈니스 관점의 기능 변경 요약
    -   **회고 질문**: 결정 이유, 과정의 어려움, 미래 개선점에 대한 3가지 유형의 심층 질문
    -   **메타데이터**: 변경 복잡도, 예상 회고 시간, 주요 초점 영역
3.  **품질 평가 UI**: 생성된 AI 질문의 품질을 체계적으로 평가하고, 그 결과를 CSV 파일로 저장하는 Streamlit 웹 앱을 제공합니다.

---

## 시작하기

### 1단계: 환경 설정

#### 1. 라이브러리 설치

프로젝트 실행에 필요한 라이브러리들을 `uv`를 사용하여 가상환경에 설치합니다.

```bash
# (가상환경이 없다면) python3 -m venv poc-env
# source poc-env/bin/activate
uv pip install -r requirements.txt
```

#### 2. API 키 설정

프로젝트 루트 디렉터리에 `.env` 파일을 생성하고, 아래 내용에 맞게 자신의 API 키를 입력하세요. 이 파일은 Git에 의해 무시되므로 안전합니다.

```
# .env 파일

# GitHub API 접근을 위한 개인 액세스 토큰
# 발급: https://github.com/settings/tokens
GITHUB_TOKEN="ghp_..."

# Google Gemini API 사용을 위한 API 키
# 발급: https://aistudio.google.com/app/apikey
GEMINI_API_KEY="AIza..."
```

#### 3. 프로젝트 설정 (`config.json`)

프로젝트의 동작 방식을 `config.json` 파일에서 쉽게 변경할 수 있습니다. 분석하고 싶은 레포지토리나 모델을 바꾸려면 이 파일을 수정하세요.

```json
{
  "repository": "tiangolo/fastapi",
  "days_to_collect": 7,
  "llm_model": "gemini-1.5-flash",
  "files": {
    "raw_commits": "commits_data.json",
    "insights": "insights_data.json",
    "evaluations": "evaluations.csv"
  }
}
```

### 2단계: 스크립트 실행

아래 순서대로 스크립트를 실행하여 전체 파이프라인을 진행합니다.

#### 1. 데이터 수집

`config.json`에 설정된 레포지토리에서 최근 커밋 데이터를 수집하여 `commits_data.json` 파일을 생성합니다.

```bash
python3 collect_commits.py
```

#### 2. 일일 회고 리포트 생성

수집된 데이터를 (날짜, 작성자) 단위로 그룹화하고, Gemini API를 호출하여 하루 동안의 작업을 종합적으로 분석한 회고 리포트를 생성합니다. 이 과정에서 **의미 있는 변경사항만 필터링**하여 AI에 전달합니다. 결과는 `daily_reports.json` 파일에 저장됩니다.

**의미 있는 변경사항 필터링 기준:**

`generate_daily_report.py` 스크립트는 회고 질문 생성에 불필요한 노이즈를 줄이기 위해 다음과 같은 기준으로 변경사항을 필터링합니다.

-   **커밋 메시지 키워드**: `lint`, `format`, `typo`, `docs`, `refactor`, `chore` 등의 키워드가 포함된 커밋은 제외됩니다.
-   **파일 확장자**: `.md`, `.yml`, `.yaml`, `.json`, `.lock` 등의 확장자를 가진 파일 변경은 제외됩니다.

이 필터링은 API 호출 효율성을 높이고, 개발자의 기능 개발 진척에 대한 회고에 집중하기 위함입니다.

```bash
python3 generate_daily_report.py
```

#### 3. 평가 UI 실행

생성된 일일 리포트와 회고 질문의 품질을 평가하는 Streamlit 웹 앱을 실행합니다.

```bash
streamlit run evaluate_ui.py
```

위 명령을 실행하면 브라우저에 평가 도구가 열립니다. 평가 결과는 사이드바의 버튼을 통해 언제든지 `evaluations.csv` 파일로 저장할 수 있습니다.