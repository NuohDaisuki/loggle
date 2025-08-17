-- ===================================
-- CREATE TABLES
-- ===================================


-- 1. 사용자 테이블
CREATE TABLE users
(
    user_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email       VARCHAR(255) NOT NULL UNIQUE,
    nickname    VARCHAR(255) NOT NULL,
    profile     VARCHAR(255),
    provider    VARCHAR(255) NOT NULL,
    provider_id VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. 개발일지 프로젝트
CREATE TABLE devlog_project
(
    devlog_project_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id           BIGINT    NOT NULL REFERENCES users (user_id),
    title             VARCHAR(255),
    description       VARCHAR(255),
    last_devlog_at    TIMESTAMP,
    last_commit_at    TIMESTAMP,
    repositories      JSONB     NOT NULL DEFAULT '[]',
    created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP

);

-- 7. 개발일지
CREATE TABLE devlog
(
    devlog_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    devlog_project_id BIGINT    NOT NULL REFERENCES devlog_project (devlog_project_id),
    user_id           BIGINT    NOT NULL REFERENCES users (user_id),
    title             VARCHAR(255),
    content           TEXT,
    created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. 개발일지 즐겨찾기
CREATE TABLE devlog_favorite
(
    favorite_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     BIGINT    NOT NULL REFERENCES users (user_id),
    devlog_id   BIGINT    NOT NULL REFERENCES devlog (devlog_id),
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. 도장 (스탬프)
CREATE TABLE stamp
(
    stamp_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    BIGINT    NOT NULL REFERENCES users (user_id),
    devlog_id  BIGINT    NOT NULL REFERENCES devlog (devlog_id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. 태그
CREATE TABLE tag
(
    tag_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name   VARCHAR(255) NOT NULL
);

-- 11. 일지-태그 다대다 관계
CREATE TABLE devlog_tag
(
    devlog_id BIGINT NOT NULL REFERENCES devlog (devlog_id),
    tag_id    BIGINT NOT NULL REFERENCES tag (tag_id),
    PRIMARY KEY (devlog_id, tag_id)
);

-- 12. Git 토큰
CREATE TABLE git_token
(
    token_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id      BIGINT       NOT NULL REFERENCES users (user_id),
    type         VARCHAR(255) NOT NULL,
    access_token VARCHAR(255) NOT NULL,
    name         VARCHAR(255),
    created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. Git 연동
CREATE TABLE git_devlog_project
(
    devlog_project_id BIGINT NOT NULL REFERENCES devlog_project (devlog_project_id),
    token_id          BIGINT NOT NULL REFERENCES git_token (token_id),
    PRIMARY KEY (devlog_project_id, token_id)
);

-- 14. Git 커밋
CREATE TABLE git_commit
(
    commit_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,                    -- PK: Git 커밋 내부 ID
    devlog_project_id BIGINT      NOT NULL REFERENCES devlog_project (devlog_project_id), -- FK: 연결된 개발일지 프로젝트 ID

    commit            VARCHAR(40) NOT NULL,                                               -- Git 커밋 SHA (40자)
    commit_date       TIMESTAMP   NOT NULL,                                               -- 커밋 생성 시각 (UTC 기준)

    old_file          TEXT        NOT NULL,                                               -- 변경 전 파일 경로
    new_file          TEXT        NOT NULL,                                               -- 변경 후 파일 경로
    diff              TEXT,                                                               -- diff 내용 (patch)
    message           TEXT,                                                               -- 커밋 메시지
    repos             TEXT,                                                               -- 저장소 경로 (예: user/repo)

    additions         INT         NOT NULL,                                               -- 추가된 라인 수
    deletions         INT         NOT NULL,                                               -- 삭제된 라인 수
    status            VARCHAR(10) NOT NULL,                                               -- 변경 상태 (modified, added 등)

    lang              VARCHAR(50),                                                        -- 주요 프로그래밍 언어 (예: Python)
    license           VARCHAR(50),
    is_used           BOOLEAN     NOT NULL DEFAULT FALSE
);

-- 2. 회고 프로젝트
CREATE TABLE retrospective_project
(
    retro_project_id  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id          BIGINT    NOT NULL REFERENCES users (user_id),
    title             VARCHAR(255),
    is_team           BOOLEAN   NOT NULL DEFAULT FALSE,
    devlog_project_id BIGINT    REFERENCES devlog_project (devlog_project_id) ON DELETE SET NULL,
    created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. 회고 폴더
CREATE TABLE retrospective_folder
(
    retro_folder_id  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    retro_project_id BIGINT    NOT NULL REFERENCES retrospective_project (retro_project_id),
    title            VARCHAR(255),
    description      VARCHAR(255),
    template         VARCHAR(255),
    created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. 회고
CREATE TABLE retrospect
(
    retro_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    retro_project_id BIGINT    NOT NULL REFERENCES retrospective_project (retro_project_id),
    retro_folder_id  BIGINT REFERENCES retrospective_folder (retro_folder_id),
    user_id          BIGINT    NOT NULL REFERENCES users (user_id),
    content          TEXT,
    created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. 팀 멤버
CREATE TABLE retrospective_member
(
    user_id          BIGINT    NOT NULL REFERENCES users (user_id),
    retro_project_id BIGINT    NOT NULL REFERENCES retrospective_project (retro_project_id),
    joined_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, retro_project_id)
);

-- ===================================
-- INSERT SAMPLE DATA
-- ===================================

-- User
INSERT INTO public.users (email, nickname, profile, provider, provider_id, created_at, updated_at)
VALUES ('gildongloggle@gmail.com', '킬킬동', null, 'google', '118084471511893713778', '2025-08-12 14:23:49.163913',
        '2025-08-12 14:23:55.381535'),
       ('juo2321@gmail.com', '찌미', null, 'google', '108295705683414805890', '2025-08-12 16:17:15.429837',
        '2025-08-12 16:17:20.724312');

-- GitToken
INSERT INTO public.git_token (user_id, type, access_token, name, created_at, updated_at)
VALUES (1, 'GITHUB', 'REDACTED', null, '2025-08-12 14:24:17.765414',
        '2025-08-12 14:24:17.765414'),
       (2, 'GITLAB', 'REDACTED', null, '2025-08-12 16:18:41.110449', '2025-08-12 16:18:41.110449');

-- Devlog Project
INSERT INTO public.devlog_project (user_id, title, description, last_devlog_at, last_commit_at, repositories,
                                   created_at, updated_at)
VALUES (1, '킬킬동 개발일지 프로젝트', '킬킬동의 투두리스트', '2025-08-12 16:06:55.727382', null, '[
  {
    "url": "https://github.com/Toondo-Dev/toondo-api",
    "type": "GITHUB"
  }
]', '2025-08-12 14:26:00.849510', '2025-08-12 16:06:55.729925');

-- Git Devlog Project
INSERT INTO public.git_devlog_project (devlog_project_id, token_id)
VALUES (1, 1);

-- Git Commit

-- Devlog
INSERT INTO public.devlog (devlog_project_id, user_id, title, content, created_at, updated_at)
VALUES (1, 1, '일일 작업 회고 및 코드 정리', e'# 요약

프로퍼티스 환경을 \'dev\'에서 \'prob\'로 변경하여 배포 환경 차별화

도커포트 번호를 8080에서 8081로 수정하여 포트 충돌 방지

UserRepository 인터페이스를 추가하여 사용자 조회 기능 확장

임시 및 미사용 파일(컨트롤러, DTO, 엔티티, 리포지토리 삭제로 정리 정돈

전반적인 코드 정리 및 불필요한 파일 정리로 유지보수성 향상

## 🤔 생각해볼 질문들

1. application.properties 파일에서 프로파일을 \'dev\'에서 \'prob\'로 변경한 이유는 무엇이며, 이 결정이 배포 또는 환경 관리를 어떻게 더 효율적으로 만들 것이라고 생각하나요?

   *답변:* 기존에는 개발용 환경(dev)과 배포 환경이 동일하게 설정되어 있어 테스트와 운영의 경계가 명확하지 않았습니다. 이를 prob(production+beta)로 변경함으로써, 실 운영 환경과 거의 동일하지만 제한된 사용자 또는 테스트 서버에서 먼저 검증할 수 있는 중간 단계를 만들었습니다. 이로 인해 배포 전 실제 데이터와 비슷한 환경에서 성능, 보안, 기능 검증이 가능해져 롤백 위험이 줄어들고 환경 관리가 훨씬 체계화될 것으로 기대됩니다.

2. 가장 많은 라인 수정이 이루어진 TmpToDoController.java 파일에서 모든 기능과 예외 처리를 효과적으로 유지하는 데 어떤 어려움이 있었고, 이를 어떻게 해결했나요?

   *답변:* 이번 변경에서 API 경로 구조 개편, DTO 수정, 서비스 계층 로직 변경이 동시에 이루어져 기능별 종속성이 복잡하게 얽혀 있었습니다. 특히, 기존 예외 처리 로직이 컨트롤러 단과 서비스 단에 혼재되어 있어 유지보수가 어려웠습니다. 이를 해결하기 위해 예외 처리를 전담하는 GlobalExceptionHandler를 도입하고, 컨트롤러에서는 단순히 서비스 호출과 응답 매핑만 담당하도록 역할을 명확히 분리했습니다. 또한 단위 테스트와 통합 테스트를 병행하여 각 기능이 정상 동작하는지 검증했습니다.

3. 대규모 변경 후 코드 구조 또는 테스트 전략에서 앞으로 어떻게 개선하여 유지보수성과 확장성을 높일 수 있을까요?

   *답변:* 앞으로는 컨트롤러, 서비스, 리포지토리 간의 역할을 더 명확하게 분리하고, 기능별 모듈화를 강화하여 의존성을 최소화할 계획입니다. 테스트 전략 측면에서는 현재의 기본 단위 테스트 외에 CI/CD 파이프라인에 자동화된 통합 테스트를 포함시켜 변경 사항이 다른 모듈에 미치는 영향을 사전에 확인할 수 있도록 할 예정입니다. 또한, Swagger와 같은 API 문서화를 지속적으로 최신 상태로 유지하여 신규 기능 확장 시에도 빠르게 연동할 수 있도록 하겠습니다.',
        '2025-08-06 14:35:50.738000', '2025-08-06 14:35:50.738000'),
        (1, 1, '사용하지 않는 코드와 파일 제거, 프로젝트 유지보수성 향상', e'# 요약

사용하지 않는 코드 및 파일 삭제로 프로젝트 정리

불필요한 서비스, 컨피그, 컨트롤러, 엔티티, 리포지토리 제거

코드 정리 후 프로젝트의 유지보수 용이성 향상


## 🤔 생각해볼 질문들

1. 이번에 대규모로 삭제된 \'TmpToDoService.java\' 파일을 제거한 이유와, 그 결정이 전체 프로젝트 구조와 유지보수에 어떤 긍정적인 영향을 미칠 것이라고 생각하시나요?

   *답변:* TmpToDoService.java는 원래 임시 기능 검증을 위해 만들어진 클래스였지만, 시간이 지나면서 실제 서비스 로직과 혼재되어 불필요한 의존성과 중복 코드가 많이 발생했습니다. 이를 제거함으로써 서비스 계층이 보다 명확해지고, 도메인별 서비스 클래스가 책임을 분산하여 관리할 수 있게 되었습니다. 결과적으로 코드 가독성이 향상되고, 신규 인원이 투입되었을 때 전체 구조를 이해하는 속도가 빨라질 것으로 기대됩니다.

2. 이전 코드의 복잡성과 많은 기능들이 한 파일에 몰려 있었던 상태를 정리하는 과정에서 가장 어려웠던 점은 무엇이었으며, 이를 어떻게 해결하셨나요?

   *답변:* 기존 코드에는 데이터 처리, 비즈니스 로직, 예외 처리, 외부 API 호출이 모두 한 파일에 들어 있어 기능 간 경계가 모호했습니다. 이를 분리하는 과정에서 가장 어려웠던 점은, 서로 얽혀 있는 로직이 많아 의존성을 풀어내는 데 시간이 오래 걸렸다는 것입니다. 해결 방법으로는 기능별 책임을 기준으로 새로운 서비스 클래스를 만들고, 공통 로직은 별도의 유틸·헬퍼 클래스로 이동시켰습니다. 또한 단계별 리팩토링을 진행하며 각 단계에서 테스트 코드를 실행해 기존 동작이 깨지지 않도록 했습니다.


3. 이번 대규모 리팩토링 후, 향후 프로젝트의 확장성과 유지보수성을 높이기 위해 어떤 점들을 더 개선하거나 자동화할 수 있다고 생각하시나요?

   *답변:* 앞으로는 신규 기능 개발 시 반드시 단위 테스트와 통합 테스트를 함께 작성하여 기능 간 결합도를 낮출 계획입니다. 또한, CI/CD 파이프라인에 정적 분석 도구(예: SonarQube)를 추가하여 코드 품질을 자동으로 검증하고, 일정 수준 이하의 품질 점수가 나오면 머지가 불가능하도록 설정할 예정입니다. 이를 통해 코드 품질 저하를 방지하고, 장기적으로는 팀 전체의 개발 효율성을 높일 수 있을 것으로 기대합니다.',
        '2025-08-08 14:42:31.711000', '2025-08-08 14:42:31.711000'),
       (1, 1, '대규모 코드 정리 및 불필요 파일 삭제로 프로젝트 정리 완료', e'# 요약

목표 관련 서비스, JWT, SMS, ToDo 컨트롤러 등 불필요한 파일 삭제

코드 정리로 프로젝트 유지보수성 향상 및 불필요 코드 제거

구조 최적화와 함께 핵심 기능에 집중할 수 있도록 정리 작업 수행

## 🤔 생각해볼 질문들

1. GoalService.java 파일에서 대부분의 코드를 삭제하고 관련 로직을 제거한 이유는 무엇이며, 이러한 결정이 앞으로 유지보수나 확장성에 어떤 영향을 미칠 것으로 예상하시나요?

   *답변:*

- 이유 :

Goal 관련 기능이 현재 제품 로드맵에서 제외되었고, 일부 로직은 다른 bounded context(예: Retro/Task 모듈)로 이관되어 중복 책임과 순환 의존성이 발생하고 있었습니다. 또한 미사용 메서드·실험적 코드가 많아 릴리즈 안정성을 해치고 있었어요.
- 기대 효과 :

유지보수성↑: 서비스 단의 책임이 명확해져 사이드 이펙트 추적이 쉬워집니다.

빌드/배포 리스크↓: 데드 코드 제거로 테스트 커버리지의 “허수”가 줄고, 변경 파급 범위가 축소됩니다.

확장성 기반 마련: 필요 시 Goal 도메인을 별도 모듈/마이크로서비스로 재도입할 수 있도록 인터페이스 경계를 단순화했습니다(YAGNI 원칙 준수).

2. 가장 많은 라인이 삭제된 GoalService.java 파일에서 이전 기능들을 제거하는 과정에서 어떤 문제점이 있었으며, 이를 어떻게 해결하셨나요?

   *답변:*

- 문제점:

서비스가 DTO 변환, 권한 체크, 트랜잭션 처리까지 다중 책임을 떠안고 있어 제거 시 연쇄 컴파일 오류가 발생.

컨트롤러/리포지토리에서 직접 참조하던 유틸/상수, 커스텀 예외들이 GoalService 내부에 섞여 있어 분리 난이도 상승.

통합 테스트가 GoalService에 과도하게 결합되어 테스트 붕괴.

- 해결:

역할 분리: 권한/인증은 SecurityAspect와 필터로, DTO 매핑은 Mapper로 이관. 트랜잭션은 서비스 경계가 남은 모듈로 축소.

안전망 구축: 기능 제거 전에 승인된 ADR(Architecture Decision Record) 작성 → 영향 범위 명시, 단계별 PR(컨트롤러 → 서비스 → 리포지토리 순)로 진행.

테스트 리빌드: Goal 연동 테스트는 계약 테스트/Mock로 전환하고, 교차 모듈은 스모크 테스트로 최소 보장. 삭제 구간은 테스트 스냅샷 갱신.

3. 현재 많은 기능 삭제로 인해 코드베이스가 간소화되었지만, 앞으로 개발이나 유지보수 측면에서 어떤 부분을 개선하거나 재구축하는 것이 필요하다고 생각하시나요?

   *답변:*

- 도메인 경계 고도화: Goal 기능을 재도입할 가능성에 대비해, 컨트롤러—서비스—리포지토리 사이에 포트/어댑터(헥사고날) 인터페이스를 남겨 재연결 비용 최소화.

- 테스트 전략 업그레이드: 핵심 흐름은 계약 테스트(Controller ↔ Service 계약), 데이터 계층은 Testcontainers로 격리된 통합 테스트 운영.

- PR마다 변경 영향 매트릭스 생성(스키마/엔드포인트/의존 모듈).

- 품질·안전 자동화:
CI에 정적 분석(SonarQube/SpotBugs), 사이클 감지(ArchUnit), 커버리지 게이트 도입.
Feature Flag 기반 점진적 릴리즈로 재도입 기능의 위험 통제.

- 문서화/운영:Swagger/OpenAPI 스키마를 버전 관리하고, ADR를 지속 업데이트.
런타임은 **관찰성(로그·메트릭·트레이싱)**을 표준화해 회귀 이슈를 신속 진단.', '2025-08-10 15:53:41.904000', '2025-08-10 15:53:41.904000'),
       (1, 1, '프로젝트 정리 및 환경설정 개선', e'# 요약

불필요한 파일 및 코드 삭제로 정리된 프로젝트 구조 확보

환경별 프로퍼티 설정 분리 및 배포 편의성 향상

공통 필터 및 WebConfig 추가로 보안 및 환경구성 강


## 🤔 생각해볼 질문들

1. 이번에 대규모 코드 정리와 관련된 파일 삭제 작업에서, 왜 기존 파일들을 제거하고 구조를 간소화하는 방향으로 결정했나요?

   *답변:* 데드 코드/실험 코드 축적: 과거 스파이크성 구현과 사용하지 않는 유틸이 남아 빌드·리뷰·테스트 비용만 키우고 있었어요.

중복 책임 & 결합도↑: 비즈니스 로직·DTO 매핑·권한 검증이 한 계층에 몰려 변경 파급 범위가 커졌습니다.

YAGNI 적용: 로드맵에서 빠진 기능을 과감히 제거해 현재 필요한 것만 유지.
→ 결과적으로 가독성↑, 변경 범위↓, 회귀 리스크↓, 신규 투입자 온보딩이 쉬워집니다.

2. 가장 많은 라인(약 210라인)이 삭제된 ToDoService.java 파일을 정리하는 과정에서 어떤 어려움이 있었고, 이를 어떻게 해결했나요?

   *답변:*
- 어려움

서비스가 다중 책임(권한 체크/트랜잭션/DTO 변환/도메인 규칙)으로 얽혀 있어 분리 시 컴파일·런타임 오류 연쇄.

컨트롤러·리포지토리에서 ToDoService 내부 상수/예외/유틸을 직접 참조 → 숨은 의존성 다수.

통합 테스트가 해당 서비스에 과결합되어 테스트 붕괴.

- 해결

역할 분리:

권한/검증 → Security/AOP

DTO 변환 → Mapper

도메인 규칙 → Domain Service

인터페이스 먼저 고정: 외부에 노출된 서비스 포트(메서드 시그니처)를 우선 확정 후 내부 구현을 단계적으로 제거.

테스트 안전망:

컨트롤러 레벨 계약 테스트로 외부 계약 유지 확인

데이터 레벨은 Testcontainers로 최소 통합 경로만 보장

단계적 PR: “참조 정리 → 구현 축소 → 삭제” 3단계로 쪼개서 리뷰/롤백 용이.

3. 이번 정리 작업 이후, 향후 유지보수나 확장성을 높이기 위해 어떤 부분을 더 개선하거나 재구성하는 것을 고려하고 있나요?

   *답변:* 아키텍처 경계: 헥사고날(포트/어댑터)로 서비스 경계를 명확히 하고, 향후 기능 재도입 시 어댑터만 추가하면 되게 설계.

품질 게이트 자동화: CI에 SonarQube/SpotBugs, ArchUnit(순환 의존 검출), 커버리지 게이트를 넣어 기준 미달 PR은 차단.

테스트 전략 업그레이드: 핵심 플로우는 계약 테스트, 리포지토리는 Testcontainers 통합 테스트, 나머지는 스모크 테스트로 비용 균형.

릴리즈 위험 관리: Feature Flag로 점진적 릴리즈/롤백 경량화.

문서/운영 표준화: OpenAPI 스키마 버전관리, ADR 지속 기록, 로깅/메트릭/트레이싱 표준 세트 적용.

데이터 계층 정비: 읽기 전용 조회는 CQRS 분리 검토, N+1 방지용 페치 전략/인덱스 정책 명시.', '2025-08-12 16:06:55.716000', '2025-08-12 16:06:55.716654');


-- Stamp
INSERT INTO public.stamp (user_id, devlog_id, created_at, updated_at)
VALUES (1, 4, '2025-08-12 16:06:55.727753', '2025-08-12 16:06:55.727753'),
       (1, 2, '2025-08-08 14:42:31.711000', '2025-08-08 14:42:31.711000'),
       (1, 3, '2025-08-10 15:53:41.904000', '2025-08-10 15:53:41.904000'),
       (1, 1, '2025-08-06 14:35:50.738000', '2025-08-06 14:35:50.738000');

-- Tag
INSERT INTO public.tag (name)
VALUES ('Spring Boot'),
       ('Docker'),
       ('Repository'),
       ('코드 정리'),
       ('환경설정'),
       ('클린코드'),
       ('리팩토링'),
       ('프로젝트 정리'),
       ('Java'),
       ('코드리팩토링'),
       ('프로젝트정리'),
       ('코드정리');

-- Devlog Tag
INSERT INTO public.devlog_tag (devlog_id, tag_id)
VALUES (1, 1),
       (1, 2),
       (1, 3),
       (1, 4),
       (1, 5),
       (2, 6),
       (2, 7),
       (2, 8),
       (3, 9),
       (3, 1),
       (3, 10),
       (3, 11),
       (4, 9),
       (4, 1),
       (4, 5),
       (4, 12);

-- Favorite
INSERT INTO public.devlog_favorite (created_at, updated_at, devlog_id, user_id)
VALUES ('2025-08-12 16:07:40.638490', '2025-08-12 16:07:40.638490', 3, 1);

-- Retrospective Project
INSERT INTO public.retrospective_project (owner_id, title, is_team, created_at, updated_at, devlog_project_id)
VALUES (1, '개인 회고 프로젝트', false, '2025-08-12 16:11:09.663471', '2025-08-12 16:11:09.663471', 1),
       (1, '팀 회고 프로젝트', true, '2025-08-12 16:11:17.702041', '2025-08-12 16:11:17.702041', null);

-- Retrospective member
INSERT INTO public.retrospective_member (retro_project_id, user_id, joined_at)
VALUES (2, 2, '2025-08-12 16:19:46.964195');

-- Retrospective folder
INSERT INTO public.retrospective_folder (retro_project_id, title, description, created_at, updated_at, template)
VALUES (2, '로글 1주차 회고', '로글 프로젝트 1주차 회고', '2025-08-12 16:24:15.367052', '2025-08-12 16:24:15.367052', 'KPT');

-- Retrospect
INSERT INTO public.retrospect (retro_project_id, retro_folder_id, user_id, created_at, updated_at, content)
VALUES (2, 1, 1, '2025-08-12 16:41:48.039650', '2025-08-12 16:41:48.039650',
        '{"try": "- 컨트롤러, 서비스, 리포지토리 역할을 더 명확히 구분하고 모듈화를 강화하여 의존성 최소화하기\n- CI/CD 파이프라인에 통합 테스트를 자동화하여 변경 영향 범위를 사전에 검증하는 절차 도입하기\n- API 문서화 도구(Swagger 등)를 활용하여 최신 상태를 유지하고, 신규 기능 확장 시 신속히 연동 가능하게 하기", "keep": "- 환경별 프로퍼티스 파일을 체계적으로 관리하여 배포 환경 차별화를 명확히 한 점\n- 도커 포트 변경으로 포트 충돌 문제를 해결하고 배포환경 안정성을 높인 점\n- 불필요한 파일 정리와 코드 정돈을 통해 유지보수성을 향상시킨 점", "problem": "- TmpToDoController 등 일부 파일에서 역할 분담과 예외 처리 구조가 복잡하여 유지보수가 어려웠던 점\n- 여러 변경사항으로 인해 코드의 의존성과 구조가 복잡해져 확장성과 테스트의 난이도가 높아진 점\n- 배포 환경 변경 후, 환경별 검증 및 테스트 전략이 보다 체계적이지 못했던 점"}');
