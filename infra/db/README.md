# infra/db

이 디렉터리는 프로젝트의 개발 및 운영 환경에서 사용되는 데이터베이스(PostgreSQL, Redis)를 Docker Compose를 통해 관리하기 위한 설정 파일들을 포함하고 있습니다.

## 디렉터리 구조

```
.
├── docker-compose.yml  # Docker Compose 설정 파일
├── init_postgre/       # PostgreSQL 데이터베이스 초기화 스크립트
│   └── 01-init.sql
├── .env.dev            # 개발 환경용 환경 변수 파일 (Git에 커밋되지 않음)
├── .env.prod           # 운영 환경용 환경 변수 파일 (Git에 커밋되지 않음)
├── .env.example        # 환경 변수 예시 파일 (Git에 커밋됨)
└── README.md           # 현재 문서
```

## 주요 파일 설명

*   **`docker-compose.yml`**:
    *   `postgres`와 `redis` 서비스를 정의합니다.
    *   개발 및 운영 환경에서 필요한 데이터베이스를 컨테이너로 실행합니다.
    *   데이터의 영속성을 위해 Docker 볼륨을 사용합니다.
    *   Redis는 `REDIS_PASSWORD` 환경 변수를 사용하여 비밀번호 인증을 설정합니다.

*   **`init_postgre/`**:
    *   PostgreSQL 데이터베이스가 처음 생성될 때 실행할 SQL 스크립트를 보관합니다.
    *   `*.sql`, `*.sh` 형식의 파일을 알파벳 순서로 실행합니다.
    *   주로 테이블 생성, 초기 데이터 삽입 등의 용도로 사용됩니다.

*   **`.env.dev` / `.env.prod`**:
    *   `docker-compose.yml`에서 사용하는 환경 변수를 정의합니다.
    *   데이터베이스 접속 정보(사용자 이름, 비밀번호, 데이터베이스 이름)와 같이 민감한 정보를 코드와 분리하여 관리합니다.
    *   `.gitignore`에 등록되어 Git 저장소에 포함되지 않습니다.

## 사용 방법

### 개발 환경 실행

아래 명령어는 `dev` 환경 변수 파일을 사용하여 개발용 데이터베이스를 실행합니다.

```bash
docker compose --env-file .env.dev up -d
```
### 개발 환경 실행 취소

```bash
docker compose down -v
```

### 운영 환경 실행

아래 명령어는 `prod` 환경 변수 파일을 사용하여 운영용 데이터베이스를 실행합니다.

```bash
docker compose --env-file .env.prod up -d
```


### 환경 변수 설정

프로젝트를 실행하기 전에 `.env.example` 파일을 참조하여 `.env.dev` 또는 `.env.prod` 파일을 생성하고 필요한 환경 변수를 설정해야 합니다.

```bash
cp .env.example .env.dev
# 또는
cp .env.example .env.prod
```

### 데이터베이스 접속

*   **PostgreSQL**: `localhost:5432`
*   **Redis**: `localhost:6379` (접속 시 `REDIS_PASSWORD` 환경 변수에 설정된 비밀번호 사용)

## 주의사항

*   `.env.*` 파일은 민감한 정보를 포함하므로 Git에 커밋하지 마십시오.
*   데이터베이스 초기화 스크립트(`init_postgre/`)는 컨테이너가 처음 생성될 때 한 번만 실행됩니다. 이미 볼륨이 생성된 상태에서는 다시 실행되지 않습니다.
*   Redis는 비밀번호 인증(`requirepass`)을 사용합니다. `REDIS_PASSWORD` 환경 변수에 설정된 비밀번호를 사용하여 접속해야 합니다.