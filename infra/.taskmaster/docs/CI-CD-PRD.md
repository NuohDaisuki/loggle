# PRD: Jenkins 기반 완전 자동화 CI/CD 파이프라인 구축

---

## <context>

### 1. 개요 (Overview)

본 문서는 React/Spring Boot 모노레포 애플리케이션을 위한 Jenkins 기반 CI/CD 파이프라인 구축 프로젝트의 요구사항을 정의합니다. 이 프로젝트는 `git push`만으로 빌드, 테스트, 다중 환경(Staging, Production) 배포까지의 전 과정을 완전 자동화하는 것을 목표로 합니다.

- **해결하려는 문제**: 수동 배포로 인한 인적 오류 및 시간 낭비, 환경별 배포 설정의 불일치, 배포 대기로 인한 개발 생산성 저하 문제를 해결합니다.
- **사용자**: 프로젝트에 참여하는 모든 개발자.
- **핵심 가치**: 현대적인 DevOps 환경을 구축하여 개발자가 코드에만 집중할 수 있도록 지원하고, 빠르고 안정적인 배포를 통해 서비스의 품질과 운영 안정성을 높입니다.

### 2. 핵심 기능 (Core Features)

- **GitLab 연동 및 자동 트리거**
  - **기능**: GitLab의 특정 브랜치(`develop`, `main`)에 소스 코드가 푸시(Push)되면 Webhook을 통해 Jenkins 파이프라인을 자동으로 실행합니다.
  - **중요성**: 개발자가 수동으로 빌드/배포를 실행할 필요가 없어지며, 코드 변경 사항이 즉시 통합 및 배포 파이프라인에 반영됩니다.
  - **동작 방식**: GitLab Repository → Settings → Webhooks에 Jenkins 파이프라인 URL을 등록하여 `push events`를 전송합니다.

- **컨테이너화된 빌드 및 프라이빗 레지스트리**
  - **기능**: React 프론트엔드와 Spring Boot 백엔드 애플리케이션을 각각의 `Dockerfile`을 사용해 Docker 이미지로 빌드합니다. 생성된 이미지는 `htpasswd`로 인증이 설정된 프라이빗 Docker Registry에 저장됩니다.
  - **중요성**: 애플리케이션과 실행 환경을 하나로 묶어 환경 간의 일관성을 보장하며, 빌드된 자산(artifact)을 중앙에서 안전하게 관리합니다.
  - **동작 방식**: Jenkins 파이프라인 내에서 `docker build` 명령을 실행하고, 빌드된 이미지를 `docker push`를 통해 `registry.loggle.ideasidus.dev`로 푸시합니다.

- **브랜치 기반 다중 환경 자동 배포**
  - **기능**: 푸시된 브랜치에 따라 배포 환경을 자동으로 분기하며, Production 환경은 무중단 Blue/Green 배포 전략을 사용합니다.
    - `develop` 브랜치 → **Staging 환경**으로 자동 배포
    - `main` 브랜치 → **Production 환경**으로 **무중단 Blue/Green 배포**
  - **중요성**: 개발/테스트 단계와 운영 단계를 분리하고, 운영 환경 배포 시 서비스 중단 없이 안정적으로 업데이트를 적용합니다.
  - **동작 방식**:
    - **Staging**: Jenkins 파이프라인에서 `develop` 브랜치를 확인하고, `docker-compose.staging.yml`을 실행하여 서비스를 업데이트합니다.
    - **Production**: `main` 브랜치 푸시 시, 배포 스크립트가 실행됩니다. 현재 활성(Blue) 환경 외에 새로운(Green) 환경을 배포하고, 테스트 후 Nginx Proxy Manager를 통해 트래픽을 Green으로 전환합니다. 이전 Blue 환경은 롤백을 위해 잠시 대기 후 제거됩니다.

- **Nginx Proxy Manager를 통한 중앙 관리**
  - **기능**: `nginx-proxy-manager`를 사용하여 모든 서비스(Jenkins, Docker Registry, Staging/Production 앱)에 대한 리버스 프록시를 설정하고, Let's Encrypt 와일드카드 인증서로 HTTPS를 중앙에서 관리합니다.
  - **중요성**: 도메인 관리와 SSL 인증서 갱신을 간소화하고, 모든 외부 트래픽을 단일 진입점(entrypoint)으로 처리하여 보안을 강화합니다.
  - **동작 방식**: 각 서비스 컨테이너를 `nginx-proxy-manager`와 동일한 Docker 네트워크에 연결하고, NPM UI에서 서브도메인과 내부 컨테이너 주소(e.g., `loggle-backend-staging:8080`)를 매핑합니다.

### 3. 사용자 경험 (User Experience)

- **사용자 페르소나**: 개발자
- **주요 사용자 흐름 (Developer's Journey)**:
  1. 개발자는 로컬 환경에서 새로운 기능 개발 또는 버그 수정을 완료합니다.
  2. 변경 사항을 `feature` 브랜치에 커밋하고 `develop` 브랜치로 Merge Request(or Pull Request)를 생성합니다.
  3. 코드 리뷰 후 `develop` 브랜치에 병합(Merge)합니다.
  4. 병합과 동시에 Jenkins 파이프라인이 자동으로 실행되어 Staging 환경(`staging.loggle.ideasidus.dev`)에 배포됩니다.
  5. 개발팀은 Staging 환경에서 변경 사항이 올바르게 동작하는지 검증합니다.
  6. 검증이 완료되면, `develop` 브랜치를 `main` 브랜치로 병합합니다.
  7. `main` 브랜치 병합 시 프로덕션 배포 파이프라인이 실행되어 Production 환경(`loggle.ideasidus.dev`)에 최종 배포됩니다.
- **UI/UX 고려사항**:
  - Jenkins의 `Blue Ocean` 플러그인을 활용하여 파이프라인의 각 단계를 시각적으로 명확하게 확인합니다.
  - 빌드/배포 실패 시 Jenkins 로그를 통해 원인을 쉽게 파악할 수 있어야 합니다.

---

## <PRD>

### 4. 기술 아키텍처 (Technical Architecture)

- **시스템 구성 요소**:
  - **CI/CD**: Jenkins (Docker 컨테이너, DooD 방식)
  - **소스 코드 관리**: GitLab (Webhook 연동)
  - **컨테이너 기술**: Docker, Docker Compose
  - **애플리케이션**: React (Frontend), Spring Boot (Backend) - Monorepo 구조
  - **리버스 프록시**: Nginx Proxy Manager
  - **배포 전략**: Blue/Green Deployment (Production 환경)
  - **이미지 저장소**: Private Docker Registry (`registry:2` 이미지)
  - **인프라**: Ubuntu Server (단일 서버)
  - **데이터베이스**: PostgreSQL, Redis (Staging은 컨테이너, Production은 네이티브 설치)

- **도메인 구조**:
  - `jenkins.loggle.ideasidus.dev`: Jenkins 대시보드
  - `registry.loggle.ideasidus.dev`: 프라이빗 Docker Registry
  - `staging.loggle.ideasidus.dev`: Staging 환경 애플리케이션
  - `loggle.ideasidus.dev`: Production 환경 애플리케이션

- **API 및 통합**:
  - **GitLab → Jenkins**: Webhook을 통한 Push 이벤트 전송
  - **Jenkins ↔ Host Docker**: Docker-outside-of-Docker(DooD) 방식을 위해 Docker 소켓(`/var/run/docker.sock`)을 볼륨 마운트하여 상호작용
  - **Jenkins ↔ Nginx Proxy Manager**: 배포 스크립트가 NPM API를 호출하여 Blue/Green 트래픽 전환을 자동화합니다.
  - **Jenkins → Docker Registry**: `htpasswd` 인증 정보를 사용하여 Docker 이미지 푸시

- **인프라 요구사항**:
  - `ideasidus.dev` 도메인 및 DNS 설정 권한
  - 와일드카드 SSL 발급이 가능한 환경
  - Docker 및 Docker Compose가 설치된 Ubuntu 서버

### 5. 개발 로드맵 (Development Roadmap)

- **Phase 1: MVP (Staging 환경 자동화 구축)**
  - **범위**: `develop` 브랜치에 대한 CI/CD 파이프라인을 구축하여 Staging 환경 배포를 자동화합니다.
  - **세부 작업**:
    1. 서버에 Nginx Proxy Manager, Jenkins, Docker Registry 컨테이너 배포.
    2. 서브도메인 DNS 설정 및 NPM에서 와일드카드 SSL 인증서 발급 및 적용.
    3. `develop` 브랜치를 감지하는 Jenkins 파이프라인(Jenkinsfile) 초안 작성.
    4. 파이프라인 내에서 프론트/백엔드 Docker 이미지 빌드 및 프라이빗 레지스트리 푸시 로직 구현.
    5. Staging 환경용 `docker-compose.staging.yml`을 사용하여 애플리케이션 배포 로직 구현.
    6. GitLab Webhook 연동 테스트.

- **Phase 2: Production 환경 구축 및 고도화**
  - **범위**: `main` 브랜치에 대한 Blue/Green 무중단 배포 파이프라인을 구축하고, 전체 프로세스를 안정화합니다.
  - **세부 작업**:
    1. `main` 브랜치를 감지하는 파이프라인 로직 확장.
    2. **Blue/Green 배포 스크립트 작성 (e.g., Shell Script)**:
        - 현재 활성 그룹(blue/green)을 식별하는 로직 구현.
        - 비활성 그룹에 새 버전의 애플리케이션 컨테이너를 배포하는 로직 구현.
        - 새 버전의 Health Check를 통해 정상 동작을 확인하는 로직 추가.
        - Nginx Proxy Manager API를 호출하여 `loggle.ideasidus.dev` 도메인의 트래픽을 새 버전으로 전환하는 로직 구현.
        - 이전 버전의 컨테이너를 정리(삭제)하는 로직 구현.
    3. Production 환경용 `docker-compose.prod.yml` 작성 및 네이티브 DB 연동 설정.
    4. Jenkins Credentials 플러그인을 사용하여 DB 접속 정보, Registry 계정, **NPM API 토큰** 등 모든 민감 정보를 안전하게 관리.
    5. 파이프라인 스크립트에 오류 처리 및 자동 롤백(트래픽 원복) 로직 추가.

- **향후 개선 사항 (Future Enhancements)**
  - 파이프라인에 자동화된 테스트(Unit Test, Integration Test) 단계 추가.
  - 배포 결과(성공/실패)를 Slack 또는 이메일로 알리는 기능 추가.
  - Production 배포 전, Jenkins UI에서 수동 승인(Manual Approval) 단계 도입.
  - 배포된 애플리케이션의 Health Check 및 기본 모니터링 시스템 연동.

### 6. 논리적 의존성 체인 (Logical Dependency Chain)

1.  **인프라 준비**: Ubuntu 서버 프로비저닝 및 Docker, Docker Compose 설치.
2.  **핵심 서비스 배포**: Nginx Proxy Manager, Jenkins, Docker Registry를 `docker-compose`로 실행.
3.  **도메인 및 SSL 설정**: 각 서브도메인을 서버 IP로 향하게 설정하고, NPM에서 리버스 프록시 및 SSL 적용.
4.  **애플리케이션 Docker화**: 프론트엔드와 백엔드 애플리케이션의 `Dockerfile`을 완성하고 로컬에서 빌드/실행 테스트.
5.  **Staging 파이프라인 우선 구축 (MVP)**: `develop` 브랜치에 대한 파이프라인을 먼저 구축하여 가장 빠르게 동작하는 결과물을 확인하고 문제점을 개선.
6.  **Production Blue/Green 파이프라인 확장**: 검증된 Staging 파이프라인 구조를 기반으로 Blue/Green 배포 스크립트와 트래픽 전환 로직을 추가.

### 7. 위험 및 완화 방안 (Risks and Mitigations)

- **위험**: DooD(Docker-outside-of-Docker) 방식의 권한 문제로 Jenkins 컨테이너가 호스트의 Docker를 제어하지 못할 수 있음.
  - **완화**: `jenkins/docker-compose.yml`에 정의된 대로 `/var/run/docker.sock` 볼륨을 정확히 마운트하고, 필요시 파일 권한을 확인/조정합니다.

- **위험**: 모노레포 구조에서 특정 앱(프론트/백엔드)의 변경사항만 빌드/배포하기 위한 로직이 복잡할 수 있음.
  - **완화**: MVP 단계에서는 변경사항과 무관하게 항상 모든 앱을 빌드/배포합니다. 추후 `git diff` 등을 활용한 쉘 스크립트를 파이프라인에 추가하여 최적화를 진행합니다.

- **위험**: 단일 서버 구성으로 인한 SPOF(Single Point of Failure).
  - **완화**: 본 프로젝트 범위에서는 수용 가능한 위험으로 판단합니다. 단, `jenkins_data`, `registry/data` 등 핵심 데이터가 저장되는 Docker 볼륨에 대한 정기적인 백업 스크립트를 작성하여 데이터 유실을 방지합니다.

- **위험**: Blue/Green 배포 중 트래픽 전환 실패 또는 새 버전(Green)의 예상치 못한 오류 발생.
  - **완화**: 배포 스크립트에 새 버전에 대한 자동화된 Health Check를 필수로 포함합니다. 트래픽 전환 실패 시, 스크립트가 자동으로 이전 버전(Blue)으로 트래픽을 유지하거나 원복시키는 롤백 로직을 구현합니다. 또한, 이전 버전을 즉시 삭제하지 않고 일정 시간 유지하여 수동 롤백 경로를 확보합니다.

- **위험**: 데이터베이스 스키마 변경과 같이 상태(Stateful)를 변경해야 하는 배포 시 Blue/Green 전략 적용이 복잡해짐.
  - **완화**: 데이터베이스 마이그레이션은 애플리케이션 배포 파이프라인과 분리하여 신중하게 관리합니다. Blue와 Green 버전이 모두 동일한 DB 스키마에서 동작할 수 있도록, 하위 호환성을 보장하는 방식으로 스키마를 변경하는 것을 원칙으로 합니다. (e.g., 새로운 컬럼 추가는 허용하되, 기존 컬럼 삭제/변경은 여러 단계에 걸쳐 진행)

### 8. 부록 (Appendix)

- **참조 파일**:
  - `/infra/ci-cd/jenkins/docker-compose.yml`
  - `/infra/ci-cd/docker-registry/docker-compose.yml`
  - `/infra/ci-cd/apps/staging/docker-compose.staging.yml`
  - `/infra/db/docker-compose.yml`

- **관련 기술 문서**:
  - Jenkins Pipeline Syntax
  - Nginx Proxy Manager
  - Docker-outside-of-Docker