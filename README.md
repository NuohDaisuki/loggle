# Loggle Project

Loggle 프로젝트는 개발자들을 위한 회고 및 개발일지 관리 플랫폼입니다.

## 프로젝트 소개 및 목표

Loggle은 개발자들이 효율적으로 회고를 작성하고 개발 과정을 기록할 수 있도록 돕는 통합 플랫폼입니다. AI 기술을 활용하여 회고록 작성을 지원하고, Git 커밋 데이터를 분석하여 개발 일지를 자동으로 생성함으로써 개발 생산성을 향상시키고 팀의 성장을 촉진하는 것을 목표로 합니다.

## 주요 기능

- **Git 커밋 분석 개발 일지**: Git 저장소의 커밋 데이터를 분석하여 개발 내역을 요약하고 개발 일지를 자동으로 생성합니다.
- **AI 기반 개발 일지 질문 생성**: 커밋 데이터에 기반해 AI로 질문을 생성해 주어 개발 일지의 내용을 더욱 쉽고 풍부하게 채울 수 있습니다.
- **개발 일지를 활용한 회고**: 기록한 개발 일지 데이터를 기반으로 AI로 회고 템플릿에 맞춰 초안을 작성 해주어 회고에 대한 부담을 낮추고 프로젝트의 마무리 루틴을 만들 수 있어요.

## 기술 스택

Loggle 프로젝트는 다음과 같은 기술 스택으로 구성되어 있습니다.

- **Frontend**: React.js (Docker 컨테이너로 배포)
- **Backend**: SpringBoot (Docker 컨테이너로 배포)
- **AI Service**: FastAPI (Python 기반, Docker 컨테이너로 배포)
- **Database**: PostgreSQL
- **Cache**: Redis
- **Containerization**: Docker, Docker Compose
- **CI/CD**: Jenkins, Docker Registry, GitLab Webhook
- **Reverse Proxy**: Nginx Proxy Manager
- **Version Control**: Git, GitLab

## 디렉토리 구조

프로젝트의 주요 디렉토리 구조와 각 디렉토리의 역할은 다음과 같습니다.

- `ai/`: AI 서비스 관련 코드 (Python, FastAPI)
- `back-end/`: 백엔드 서비스 관련 코드 (Java, Spring Boot)
- `front-end/`: 프론트엔드 서비스 관련 코드 (React.js)
- `infra/`: 인프라 설정 및 스크립트 (CI/CD, 데이터베이스, Nginx Proxy Manager 등)
- `exec/`: 실행 및 배포 관련 문서 (빌드/배포 매뉴얼, DB 덤프, 시연 시나리오 등)
- `loggle-presentation/`: 프로젝트 발표 자료, 시스템 아키텍쳐 등

## 로컬 개발 환경 설정

이 프로젝트는 Docker Compose를 사용하여 로컬 개발 환경을 쉽게 구축할 수 있도록 지원합니다.

### 1. `.env` 파일 설정

프로젝트 루트 디렉토리에 `.env` 파일이 존재하는지 확인하고, `docker-compose.local.yml`에서 필요한 환경 변수들이 올바르게 설정되어 있는지 확인합니다. `.env.example` 파일을 참고하여 `.env` 파일을 생성할 수 있습니다.

### 2. Docker Compose를 이용한 서비스 실행

프로젝트 루트 디렉토리에서 다음 명령어를 실행하여 모든 서비스를 빌드하고 실행합니다.

```bash
docker compose -f docker-compose.local.yml up --build -d
```

- `--build`: Dockerfile이나 빌드 컨텍스트의 변경 여부와 관계없이 모든 서비스를 강제로 다시 빌드합니다. (선택 사항, 첫 실행 시 유용)
- `-d`: 백그라운드에서 컨테이너를 실행합니다.

### 3. 서비스 접근

- **프론트엔드**: `http://localhost:80`
- **백엔드**: `http://localhost:8080`, `http://localhost:8080/swagger-ui.html`
- **AI**: `http://localhost:8000`, `http://localhost:8000/docs`
- **PostgreSQL**: `localhost:5432`
- **Redis**: `localhost:6379`

### 4. 서비스 중지

```bash
docker compose -f docker-compose.local.yml down
```

- `-v`: 명명된 볼륨도 삭제합니다 (현재는 데이터베이스 볼륨만 명명되어 데이터베이스 삭제).

### 5. 특정 서비스만 실행

모든 서비스를 실행하는 대신, `docker-compose.local.yml` 파일에 정의된 특정 서비스만 선택적으로 실행할 수 있습니다. 예를 들어, `frontend` 서비스만 실행하려면 다음 명령어를 사용합니다.

```bash
docker compose -f docker-compose.local.yml up --build -d frontend
```

여러 서비스를 동시에 실행하려면 서비스 이름을 공백으로 구분하여 나열합니다.

```bash
docker compose -f docker-compose.local.yml up --build -d frontend backend
```

이는 개발 중 특정 부분만 테스트하거나 리소스를 절약해야 할 때 유용합니다.
