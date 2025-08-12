# Loggle AI 서버 (FastAPI)

FastAPI 기반으로 개발된 Loggle AI 서버입니다.  
커밋 수집 및 LLM 요청/응답을 담당합니다.

### ⚠️ 개발 환경 안내

- **반드시 `dev-ai` 브랜치에서 개발/실행**하세요.
    > 현재 개발 중인 브랜치: **`dev-ai`**  
- 모든 명령어는 루트 디렉토리 기준으로 작성되어 있습니다.
- Python 3.10 이상 권장


### 📁 프로젝트 구조
```bash
ai/
│
├── main.py                # FastAPI 앱 진입점
├── app/
│   ├── api/               # API 라우터 정의
│   ├── services/          # 핵심 로직 처리
│   ├── models/            # Pydantic 모델
│   └── config.py          # 설정 파일 로딩
├── .env                   # 환경변수 파일
├── requirements.txt       # 의존성 패키지 목록
└── README.md              
```

---

## 📦 환경 세팅

### 0. [루트] 브랜치 체크아웃

```bash
cd ~/CorePJT/S13P11B207  # 적당히 바꾸세요
git checkout dev-ai
```


### 1. [ai/] Conda 가상환경 생성 및 활성화 
```bash
cd ai

# 가상환경 생성
conda create -n loggle-ai python=3.10 -y

# 가상환경 활성화
conda activate loggle-ai
```

### 2. [ai/] 필수 패키지 설치
```bash
pip install -r requirements.txt
```

### 3. [ai/] .env 환경변수 설정
.env 파일을 ai/ 폴더에 생성하고 다음과 같이 작성:
```ini
OPENAI_API_KEY=sk-xxxxxx
GITHUB_TOKEN=ghp_xxxxxx
GITLAB_TOKEN=glpat-xxxxxx
등등...
```

### 5. [ai/] 서버 실행
```bash
uvicorn main:app --reload
```
- main: main.py 파일
- app: FastAPI 인스턴스 (app = FastAPI())
- --reload: 코드 수정 시 자동 재시작

### 6. 실행 확인/테스트
Swagger UI로 API 테스트 가능 
브라우저로 접속:
```bash
http://localhost:8000/docs
```

---
### 🛠️ 주의사항
가상환경(loggle-ai)을 반드시 활성화하세요.

항상 dev-ai 브랜치 기준으로 작업하세요.

.env는 절대 커밋하지 마세요 (.gitignore에 포함).