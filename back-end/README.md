# Loggle 백엔드 애플리케이션

이 디렉토리에는 Loggle의 Spring Boot 백엔드 애플리케이션이 포함되어 있습니다.

## Docker 사용법 (Docker Compose를 통한 통합 관리)

이 애플리케이션은 프로젝트 루트 디렉토리의 `docker-compose.dev.yml` 파일을 통해 프론트엔드 애플리케이션과 함께 관리됩니다.

**1. Docker 이미지 빌드:**

프로젝트 루트 디렉토리에서 다음 명령을 실행하여 백엔드 및 프론트엔드 Docker 이미지를 빌드합니다:

```bash
docker compose -f docker-compose.dev.yml build
```

**2. Docker 컨테이너 실행:**

프로젝트 루트 디렉토리에서 다음 명령을 실행하여 백엔드 및 프론트엔드 컨테이너를 시작합니다:

```bash
docker compose -f docker-compose.dev.yml up -d
```

**3. 컨테이너 중지 및 제거:**

```bash
docker compose -f docker-compose.dev.yml down
```

**참고:** 백엔드 애플리케이션의 환경 변수는 `back-end/.env` 파일에서 로드됩니다.
