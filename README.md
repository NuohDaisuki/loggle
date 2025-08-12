# Loggle Project

Loggle 프로젝트는 개발자들을 위한 회고 및 개발일지 관리 플랫폼입니다.

## 로컬 개발 환경 설정

이 프로젝트는 Docker Compose를 사용하여 로컬 개발 환경을 쉽게 구축할 수 있도록 지원합니다.

### 1. `.env` 파일 설정

프로젝트 루트 디렉토리에 `.env` 파일이 존재하는지 확인하고, `docker-compose.local.yml`에서 필요한 환경 변수들이 올바르게 설정되어 있는지 확인합니다. `.env.example` 파일을 참고하여 `.env` 파일을 생성할 수 있습니다.

### 2. Docker Compose를 이용한 서비스 실행

프로젝트 루트 디렉토리에서 다음 명령어를 실행하여 모든 서비스를 빌드하고 실행합니다.

```bash
docker-compose -f docker-compose.local.yml up --build -d
```

*   `--build`: Dockerfile이나 빌드 컨텍스트의 변경 여부와 관계없이 모든 서비스를 강제로 다시 빌드합니다. (선택 사항, 첫 실행 시 유용)
*   `-d`: 백그라운드에서 컨테이너를 실행합니다.

### 3. 서비스 접근

*   **프론트엔드**: `http://localhost:80`
*   **백엔드**: `http://localhost:8080`
*   **PostgreSQL**: `localhost:5432`
*   **Redis**: `localhost:6379`

### 4. 서비스 중지

```bash
docker-compose -f docker-compose.local.yml down
```

### 5. 특정 서비스만 실행

모든 서비스를 실행하는 대신, `docker-compose.local.yml` 파일에 정의된 특정 서비스만 선택적으로 실행할 수 있습니다. 예를 들어, `frontend` 서비스만 실행하려면 다음 명령어를 사용합니다.

```bash
docker-compose -f docker-compose.local.yml up --build -d frontend
```

여러 서비스를 동시에 실행하려면 서비스 이름을 공백으로 구분하여 나열합니다.

```bash
docker-compose -f docker-compose.local.yml up --build -d frontend backend
```

이는 개발 중 특정 부분만 테스트하거나 리소스를 절약해야 할 때 유용합니다.

## 개발 시 주의사항: 백엔드를 IDE에서 실행하는 경우

`docker-compose.local.yml` 파일의 `frontend` 서비스는 `backend` 서비스에 `depends_on`으로 의존성을 가집니다. 이는 `docker-compose up frontend` 명령 시 `backend` 컨테이너도 함께 시작됨을 의미합니다.

만약 백엔드를 IDE(예: IntelliJ, Eclipse)에서 직접 실행하고 프론트엔드만 Docker 컨테이너로 실행하고자 한다면, 다음 사항을 고려해야 합니다.

### 1. `depends_on` 제거 (선택 사항)

`docker-compose.local.yml` 파일에서 `frontend` 서비스의 `depends_on: - backend` 라인을 제거할 수 있습니다. 이렇게 하면 `frontend` 컨테이너를 시작할 때 `backend` 컨테이너가 자동으로 시작되지 않습니다.

### 2. 프론트엔드에서 백엔드 API 호출 URL 변경

Docker 컨테이너 내부에서 `localhost`는 해당 컨테이너 자신을 의미합니다. 따라서 프론트엔드 컨테이너가 호스트 머신(IDE가 실행 중인 곳)의 백엔드에 접근하려면 `localhost` 대신 다른 주소를 사용해야 합니다.

*   **Docker Desktop (macOS, Windows) 환경**: `host.docker.internal`을 사용합니다.
    예: `http://host.docker.internal:8080`
*   **Linux 환경**: 호스트 머신의 실제 IP 주소를 사용하거나, `/etc/hosts` 파일에 `host.docker.internal`을 호스트 IP로 매핑하는 설정을 추가해야 할 수 있습니다.

프론트엔드 애플리케이션의 API 호출 URL 설정(예: `front-end/src/lib/axios.ts` 또는 환경 변수)을 위 주소로 변경해야 합니다.
