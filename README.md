# Loggle Project

Loggle 프로젝트는 개발자들을 위한 회고 및 개발일지 관리 플랫폼입니다.

## 로컬 개발 환경 설정

이 프로젝트는 Docker Compose를 사용하여 로컬 개발 환경을 쉽게 구축할 수 있도록 지원합니다.

### 1. `.env` 파일 설정

프로젝트 루트 디렉토리에 `.env` 파일이 존재하는지 확인하고, `docker-compose.local.yml`에서 필요한 환경 변수들이 올바르게 설정되어 있는지 확인합니다. `.env.example` 파일을 참고하여 `.env` 파일을 생성할 수 있습니다.

### 2. Docker Compose를 이용한 서비스 실행

프로젝트 루트 디렉토리에서 다음 명령어를 실행하여 모든 서비스를 빌드하고 실행합니다.

```bash
docker compose -f docker-compose.local.yml up --build -d
```

*   `--build`: Dockerfile이나 빌드 컨텍스트의 변경 여부와 관계없이 모든 서비스를 강제로 다시 빌드합니다. (선택 사항, 첫 실행 시 유용)
*   `-d`: 백그라운드에서 컨테이너를 실행합니다.

### 3. 서비스 접근

*   **프론트엔드**: `http://localhost:80`
*   **백엔드**: `http://localhost:8080`, `http://localhost:8080/swagger-ui.html`
*   **AI**: `http://localhost:8000`, `http://localhost:8000/docs`
*   **PostgreSQL**: `localhost:5432`
*   **Redis**: `localhost:6379`

### 4. 서비스 중지

```bash
docker compose -f docker-compose.local.yml down
```

*   `-v`: 명명된 볼륨도 삭제합니다 (현재는 데이터베이스 볼륨만 명명되어 데이터베이스 삭제).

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
