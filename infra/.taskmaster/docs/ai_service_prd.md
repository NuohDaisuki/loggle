# 개요
AI 서비스(FastAPI 기반)를 기존 CI/CD 파이프라인에 통합하여 `back-end`, `front-end`와 같이 배포 자동화를 구현하는 것을 목표로 합니다.

# 핵심 기능
- AI 서비스용 Dockerfile 작성
- Jenkins 파이프라인에 AI 서비스 빌드, 테스트, 배포 스테이지 추가
- `docker-compose` 설정 파일들에 AI 서비스 추가
- Nginx 리버스 프록시 설정에 AI 서비스 라우팅 추가

# 기술 아키텍처
- **AI 서비스 컨테이너화**: `ai/` 디렉토리에 `Dockerfile`을 생성하여 FastAPI 애플리케이션을 컨테이너화합니다.
- **CI/CD 파이프라인 수정**: `Jenkinsfile`에 AI 서비스를 위한 빌드, 테스트, 이미지 푸시, 배포 단계를 추가합니다.
- **서비스 오케스트레이션**: Staging 및 Production 환경의 `docker-compose.yml` 파일에 AI 서비스를 추가하여 다른 서비스들과 함께 관리될 수 있도록 합니다.
- **네트워크 라우팅**: Nginx Proxy Manager를 통해 AI 서비스의 API 엔드포인트가 외부로 노출될 수 있도록 라우팅 규칙을 추가합니다.

# 개발 로드맵
- **1단계 (기반 구축)**:
    - `ai/` 디렉토리에 `Dockerfile` 작성 및 로컬 환경에서 이미지 빌드 검증.
    - Docker Registry에 AI 서비스 이미지를 푸시하는 Jenkins 파이프라인 스크립트 작성.
- **2단계 (Staging 배포)**:
    - `ci-cd/apps/staging/docker-compose.staging.yml` 파일에 AI 서비스 추가.
    - Jenkins 파이프라인을 통해 Staging 환경에 AI 서비스를 자동으로 배포하는 기능 구현.
- **3단계 (Production 배포)**:
    - `ci-cd/apps/production/docker-compose.blue.yml` 및 `docker-compose.green.yml` 파일에 AI 서비스 추가.
    - Jenkins 파이프라인을 통해 Production 환경에 Blue/Green 방식으로 AI 서비스를 배포하는 기능 구현.
- **4단계 (최종 통합)**:
    - Nginx Proxy Manager에 AI 서비스로의 라우팅 경로 추가.
    - 전체 파이프라인 테스트 및 안정화.

# 논리적 의존성
1. AI 서비스의 Dockerfile이 먼저 작성되어야 이미지를 빌드하고 배포할 수 있습니다.
2. Docker 이미지가 레지스트리에 푸시된 후에 Staging 및 Production 환경에 배포할 수 있습니다.
3. 서비스가 각 환경에 성공적으로 배포된 후에 Nginx 라우팅 설정을 추가하여 외부 접근을 활성화할 수 있습니다.
