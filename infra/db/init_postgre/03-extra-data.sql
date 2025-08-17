-- DevlogProject (손댈 것 없음)
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (3, 1, '자바 학습 기록', '', null, null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207.git", "type": "GITHUB"}]', '2025-08-16 15:24:01.655118', '2025-08-16 15:24:01.672058');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (4, 1, '파이썬 기초 연습', '', null, null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207.git", "type": "GITLAB"}]', '2025-08-16 15:27:43.823755', '2025-08-16 15:27:43.837153');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (5, 1, '개인 포트폴리오 웹사이트 개발', '', null, null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207.git", "type": "GITLAB"}]', '2025-08-16 15:27:59.939223', '2025-08-16 15:27:59.947450');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (6, 1, 'Node.js 기반 REST API', '', null, null, '[{"url": "https://github.com/Toondo-Dev/toondo-api", "type": "GITLAB"}]', '2025-08-16 15:28:14.745530', '2025-08-16 15:30:50.166105');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (7, 1, 'CRUD 기능 구현', '', null, null, '[{"url": "https://github.com/Toondo-Dev/toondo-api", "type": "GITLAB"}]', '2025-08-16 15:28:31.931796', '2025-08-16 15:28:31.940322');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (8, 1, 'SSAFY 학습 기록', '', '2025-08-16 17:09:06.472656', null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207", "type": "GITLAB"}]', '2025-08-16 15:28:50.752246', '2025-08-16 17:09:06.476544');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (9, 1, '백엔드 서비스 데모 프로젝트', '', null, null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207.git", "type": "GITLAB"}]', '2025-08-16 15:29:04.330821', '2025-08-16 15:29:04.339182');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (10, 1, '자바스크립트 미니 프로젝트', '', null, null, '[{"url": "https://github.com/Toondo-Dev/toondo-api", "type": "GITLAB"}]', '2025-08-16 15:29:25.034353', '2025-08-16 15:29:39.930047');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (11, 1, 'Vue.js로 만든 To-Do 앱', '', null, null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207", "type": "GITLAB"}]', '2025-08-16 15:30:08.557850', '2025-08-16 15:30:08.566187');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (12, 1, '풀스택 학습', '', null, null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207", "type": "GITLAB"}]', '2025-08-16 15:30:33.286007', '2025-08-16 15:30:33.294774');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (13, 1, 'Docker 배포 실습', '', null, null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207.git", "type": "GITLAB"}]', '2025-08-16 15:31:11.604367', '2025-08-16 15:31:11.609504');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (14, 1, 'React로 만든 영화 정보 앱', '', null, null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207.git", "type": "GITLAB"}]', '2025-08-16 15:31:24.616724', '2025-08-16 15:31:24.626285');
INSERT INTO public.devlog_project (devlog_project_id, user_id, title, description, last_devlog_at, last_commit_at, repositories, created_at, updated_at) VALUES (15, 1, 'CSS 레이아웃/반응형 실습', '', null, null, '[{"url": "https://lab.ssafy.com/s13-webmobile2-sub1/S13P11B207.git", "type": "GITLAB"}]', '2025-08-16 15:31:39.787855', '2025-08-16 15:31:39.793780');

-- GitDevlogProject (token_id = 4 : 테스트 깃랩 토큰)
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (3, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (4, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (5, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (6, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (7, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (8, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (9, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (10, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (11, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (12, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (13, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (14, 4);
INSERT INTO public.git_devlog_project (devlog_project_id, token_id) VALUES (15, 4);

-- Devlog

INSERT INTO public.devlog (devlog_id, devlog_project_id, user_id, title, content, created_at, updated_at) VALUES (5, 8, 1, '프론트엔드 프로젝트 초기 세팅 및 코드 정리', e'# 요약

기본 App.tsx 코드 수정 및 컴포넌트 구조 정리

폴더 구조화 및 프로젝트 관련 파일 추가 (HTML, SVG, CSS, 환경설정)

ESLint, Prettier, Vite 환경설정 및 관련 규칙 적용


## 🤔 생각해볼 질문들

1.loggle-front/src/App.tsx에서 viteLogo를 삭제하여 불필요한 이미지 임포트를 제거했고, 이 변경이 빌드 크기·성능 최적화에 어떤 영향을 미쳤는지, 그리고 이후 유지보수 관점에서 어떤 고려가 필요할까요?

   *답변:* 불필요한 에셋 제거로 최종 번들 크기 감소 및 브라우저 리소스 낭비 방지 → 로딩 속도가 소폭 개선된다.

유지보수 측면에서는 “안 쓰는 리소스는 과감히 제거한다”는 컨벤션을 정리해두면, 추후 유사한 불필요 임포트를 방치하지 않고 코드베이스를 깔끔하게 유지할 수 있다.

2.loggle-front/.gitignore에서 여러 로그 및 빌드 폴더를 제외하도록 규칙을 추가했는데, 이로 인해 발생할 수 있는 파일 누락 또는 오탐지 문제는 어떤 것들이 있으며, 이를 어떻게 해결할 수 있나요?
   *답변:* 누락 문제: 광범위한 패턴(*.log, dist/)이 의도치 않게 필요한 파일까지 무시할 수 있다.

오탐지 문제: 환경에 따라 관리해야 할 설정 파일이 무시되지 않고 커밋될 수 있다.

해결책: 패턴을 구체적으로 작성(/dist vs dist/), 필요 시 global gitignore 활용, 그리고 pre-commit hook으로 불필요 파일이 커밋되지 않도록 자동화한다.

3.loggle-front/eslint.config.js에서 다양한 규칙과 플러그인을 통합하여 구성했는데, 이 구조에서 성능 저하 또는 규칙 충돌 가능성을 줄이기 위해 어떤 리팩토링 또는 최적화 방안을 고려할 수 있을까요?
   *답변:* 성능 최적화: eslint --cache 적용, overrides를 통해 확장자별 최소 규칙만 검사.

규칙 충돌 방지: Prettier와 중복되는 규칙은 eslint-config-prettier로 끄고, 팀 컨벤션을 문서화.

리팩토링 전략: 모노레포 확장 시 base config를 두고 프로젝트별로 extends를 적용, 불필요 플러그인은 과감히 제거해 경량화.', '2025-08-01 15:44:06.489000', '2025-08-01 15:44:06.489000');

INSERT INTO public.devlog (devlog_id, devlog_project_id, user_id, title, content, created_at, updated_at) VALUES (6, 8, 1, '홈과 마이페이지 UI 구조 개선 및 공통 컴포넌트 확장', e'# 요약

홈 페이지에 모바일/데스크톱 사이드바 및 Folder 컴포넌트 추가

마이페이지 레이아웃 및 네비게이션 구조 개선, 모바일 토글 기능 구현

랜딩 페이지 텍스트 및 로고 위치 조정, 공통 스타일 변수 및 컴포넌트 확장

## 🤔 생각해볼 질문들

1.Home.tsx에서 모바일과 데스크톱용 사이드바를 각각 MSidebar와 Sidebar로 분리하여 반응형 UI를 구현했습니다(+ isOpen 상태와 onClose 핸들러를 별도 관리). 이 구조 변경이 유지보수성과 확장성에 어떤 이점을 제공하며, 기존 방식과 비교했을 때 고려해보셨나요?

   *답변:* 홈 화면에서는 사이드바를 **MSidebar(모바일)**와 **Sidebar(데스크톱)**으로 분리했다.
기존에는 한 컴포넌트 안에서 조건문과 미디어쿼리로 UI를 분기했는데, 점점 코드가 복잡해지고 테스트하기도 어려웠다.

이번에 분리하면서 얻은 장점은 크게 세 가지다.

유지보수성: 모바일과 데스크톱에서 요구하는 기능이 다르다. 예를 들어 모바일은 드로어 형태라 닫기 애니메이션, 스크롤 잠금, 포커스 제어가 필요하지만, 데스크톱은 항상 열려 있는 구조라 이런 처리가 필요 없다. 따로 관리하니 각각 로직이 훨씬 단순해졌다.

확장성: 앞으로 모바일에 스와이프 제스처를 추가하거나, 데스크톱에 폴더 접기 기능을 추가할 때, 서로 영향을 주지 않고 독립적으로 확장할 수 있다.

접근성: aria-modal 속성이나 Esc 키 핸들러처럼 모바일에 특화된 접근성 패턴을 구현하기 수월해졌다.

물론 단일 컴포넌트로 미디어쿼리 분기만 두는 방법도 있었지만, 리사이즈 시 열림/닫힘 상태가 꼬일 수 있고, 코드가 너무 복잡해지는 단점이 있었다. 결과적으로 분리하는 게 테스트와 유지보수 모두에 유리하다고 판단했다.

2.Mypage.tsx에서 모바일과 데스크톱 레이아웃을 각각 별도 컴포넌트로 분리하면서 상태 관리와 렌더링 로직이 복잡해졌습니다(+ isSidebarOpen 상태와 모바일 메뉴 버튼). 이 과정에서 겪은 가장 큰 난점은 무엇이었으며, 이를 어떻게 해결했나요?

   *답변:* 마이페이지도 모바일과 데스크톱 레이아웃을 분리했는데, 이 과정에서 상태 관리가 가장 큰 난점이었다.

예를 들어 모바일에서는 isSidebarOpen 상태와 메뉴 토글 버튼이 필요하지만, 데스크톱은 기본적으로 항상 사이드바가 열려 있다. 뷰포트를 전환할 때 이 상태가 꼬여서, 데스크톱으로 전환했는데 사이드바가 닫혀 있는 문제가 생겼다.

이를 해결하기 위해 미디어쿼리 훅을 사용해서 뷰포트 크기를 감지하고, 데스크톱으로 넘어가면 isSidebarOpen=true로 자동 초기화되도록 했다. 이렇게 하니 상태 불일치 문제가 깔끔하게 해결되었다.

또 하나의 문제는 포커스와 스크롤 제어였다. 모바일에서 사이드바를 열면 뒷배경이 스크롤되거나 포커스가 빠져나가는 문제가 있었는데, 이 부분은 body 스크롤 잠금과 포커스트랩을 커스텀 훅으로 공통화해서 처리했다.

마지막으로, 내비게이션 항목 렌더링 코드가 모바일/데스크톱에 중복되길래 이를 별도 컴포넌트로 뽑아 재사용하도록 정리했다. 결과적으로 로직은 복잡했지만, 구조를 나눠서 관리하니 훨씬 명확해졌다.

3.Button.tsx에서 다양한 버튼 스타일을 colorStyles 객체로 통합하고, hover/pressed 상태를 일관성 있게 관리하도록 리팩토링했습니다(+ colorStyles 객체와 className 조합). 이 구조가 성능이나 유지보수성 측면에서 어떤 개선 효과를 기대할 수 있으며, 더 나은 확장 방안이 있다면 무엇인가요?

   *답변:* 버튼은 기존에 스타일이 산발적으로 관리되고 있었는데, 이를 colorStyles 객체로 통합했다. 이제 버튼의 색상/hover/pressed 상태가 한 곳에서 정의되므로,

유지보수성: 새 버튼 색상을 추가하거나 수정할 때 한 군데만 고치면 된다.

일관성: hover, pressed 같은 상호작용 상태를 어디서든 동일하게 적용할 수 있다.

성능 측면: className 조합만으로 처리되기 때문에 불필요한 조건 렌더링이 줄어든다.

앞으로 확장할 때는 버튼 크기나 아이콘 유무 같은 속성도 variant나 size 개념으로 추상화하면 더 깔끔한 구조가 될 거라 본다.', '2025-08-02 16:36:19.553000', '2025-08-02 16:36:19.553000');
INSERT INTO public.devlog (devlog_id, devlog_project_id, user_id, title, content, created_at, updated_at) VALUES (7, 8, 1, '리액트 앱 구조 수정 및 SEO 컴포넌트 추가', e'# 요약

App.tsx에서 기본 구조를 간소화하고 Router만 렌더링하도록 수정

SEO.tsx 컴포넌트 새로 작성하여 메타 태그와 SNS 공유 정보 개선

코드 변경을 통해 프로젝트의 유지보수성과 검색엔진 최적화 강화

## 🤔 생각해볼 질문들

1.loggle-front/src/App.tsx에서 기존의 SidebarProvider와 AppSidebar를 제거하고 Router만 반환하는 구조로 변경했습니다(+ return (<><Router/></>)). 이 변경으로 컴포넌트 구조와 상태 관리 방식을 어떻게 재설계했고, 향후 확장성이나 유지보수성 측면에서 어떤 장단점이 예상되나요?

   *답변:* 기존 App.tsx에는 SidebarProvider와 AppSidebar가 포함되어 있었다. 하지만 프로젝트가 커질수록 전역 상태와 UI를 한 파일에 몰아두면 유지보수가 어려워지고, 특정 화면에서는 불필요한 리소스를 로드하게 되는 문제가 있었다.

그래서 App.tsx에서는 오직 Router만 반환하도록 단순화했다. 이렇게 하니 App.tsx의 역할이 라우팅 관리로 명확해졌고, 각 페이지나 레이아웃에서 필요한 전역 컴포넌트를 선택적으로 조합할 수 있게 되었다.

이 변경으로 얻은 장점은 다음과 같다:

관심사 분리: 전역 UI와 상태 관리가 App.tsx에서 분리되어 코드 가독성이 좋아졌다.

확장성: 추후 사이드바나 헤더를 다시 추가할 때는 공통 Layout 컴포넌트를 만들어 라우터 내부에서만 관리하면 된다.

단점도 있다. 공통 UI가 흩어질 위험이 있고, 전역 상태를 어디서 관리할지 정리하지 않으면 혼란이 생길 수 있다. 이 부분은 Context나 별도 전역 Layout 구조를 도입해 보완할 예정이다.

2.loggle-front/src/components/SEO.tsx에서 SEO 컴포넌트를 새로 추가하여 Helmet을 이용한 메타 태그를 구성했으며, 기본값과 커스터마이징 옵션도 포함시켰습니다(+ return (<Helmet>...</Helmet>)). 이 과정에서 어떤 렌더링 또는 SEO 최적화 관련 난점이 있었으며, 이를 어떻게 해결했나요?

   *답변:* SEO 강화를 위해 SEO.tsx라는 컴포넌트를 새로 만들었다. 여기서는 React Helmet을 이용해 title, description, og:image 같은 메타 태그를 관리한다.

구현 과정에서 어려웠던 점은 크게 두 가지였다.

메타 태그 기본값과 페이지별 커스터마이징을 어떻게 조합할지 고민 → 기본 템플릿을 두고, props로 덮어쓰는 방식으로 해결했다.

렌더링 시점 문제 → 클라이언트 사이드 렌더링만 고려하면 SEO 효과가 제한적이다. 하지만 현재 프로젝트 구조에서는 SSR을 쓰지 않으므로, 우선 Helmet을 기반으로 동적 메타 태그만 적용했다.

이렇게 하니 페이지별로 쉽게 메타 태그를 관리할 수 있고, SNS 공유 시에도 더 나은 미리보기(썸네일, 제목, 설명)를 제공할 수 있다.


3.새로 추가된 SEO 컴포넌트는 Helmet을 활용하여 메타 태그를 동적으로 처리하는 구조입니다(+ <Helmet>...</Helmet>). 이 구조가 렌더링 성능이나 서버사이드 렌더링 시 최적화에 어떤 영향을 미치며, 개선할 방법이 있다면 무엇일까요?

   *답변:* Helmet 기반 SEO는 클라이언트 렌더링 시점에서 동작하기 때문에, 검색엔진 크롤러가 자바스크립트를 제대로 처리하지 못하면 한계가 있다. SSR(Next.js 같은 환경)에서는 초기 HTML에 메타 태그가 포함되므로 SEO 효과가 훨씬 강력하다.

따라서 현재 구조에서는 클라이언트 SEO 최적화 수준에 그치지만, 장기적으로 서버사이드 렌더링이나 Static Site Generation(SSG)을 도입하면 훨씬 효과적일 것이다. 또, 성능 면에서는 Helmet이 DOM 조작을 하므로 아주 약간의 비용이 발생하지만 체감하기 어려운 수준이다.', '2025-08-03 16:40:25.042000', '2025-08-03 16:40:25.042000');
INSERT INTO public.devlog (devlog_id, devlog_project_id, user_id, title, content, created_at, updated_at) VALUES (8, 8, 1, 'SEO, 사이드바, 버튼 컴포넌트 구조 개선', e'# 요약

SEO 컴포넌트 재구성 및 메타 태그 최적화

버튼 컴포넌트와 아이콘 컴포넌트의 구조 개선 및 확장성 강화

다양한 입력 폼 컴포넌트와 UI 템플릿, 페이지 레이아웃 수정

## 🤔 생각해볼 질문들

1.SEO.tsx에서 기본 메타 태그와 오픈 그래프, 트위터 카드 태그를 모두 포함하는 구조로 통합했습니다(+Helmet 내부에 여러 메타 태그를 배치). 이 구조 변화로 SEO 태그 관리의 일관성과 확장성은 어떻게 향상됐으며, 기존 방식 대비 어떤 장단점이 있나요?

   *답변:* 기존에는 각 페이지에서 필요한 메타 태그를 따로 작성했는데, 이 방식은 누락이나 중복이 생기기 쉬웠다. 그래서 이번에 SEO.tsx 컴포넌트를 새로 만들고, 그 안에서 기본 메타 태그, 오픈 그래프 태그, 트위터 카드 태그를 한 번에 관리하도록 구조를 바꿨다.

이렇게 통합한 덕분에 일관성이 크게 좋아졌다. 모든 페이지가 동일한 규칙을 따르니, SEO 품질을 일정하게 유지할 수 있다. 또, 페이지별로 다른 정보를 적용하고 싶을 때는 props로 값을 넘겨서 덮어쓰면 되므로 확장성도 확보됐다.

물론 여전히 클라이언트 사이드 렌더링만 사용하기 때문에 검색 엔진 크롤러가 자바스크립트를 처리하지 못하면 한계가 있다는 단점은 남아 있다. 하지만 프로젝트 규모가 커지면 SSR이나 SSG로 확장할 여지를 남겨뒀다는 점에서 이번 구조화는 의미가 크다.

2.app-sidebar.tsx에서 전체 UI 코드가 삭제되어 구조가 비어있게 되었으며, 이전 구현의 복잡성과 의존성 문제로 인해 재구성에 어려움이 있었습니다. 어떤 부분이 가장 난점이었으며, 이를 해결하기 위해 어떤 전략을 고려했나요?

   *답변:* 사이드바 관련 코드에서는 기존 구현이 너무 복잡하고 의존성이 많아서, 이번에 아예 UI 코드를 걷어내고 구조를 비워둔 상태로 정리했다. 이전 버전은 여러 상태와 스타일이 뒤엉켜 있어서 유지보수가 거의 불가능했고, 다른 컴포넌트와의 결합도 지나치게 강했다.

가장 큰 난점은 상태 관리의 꼬임이었다. 모바일과 데스크톱을 모두 지원하려다 보니 열림/닫힘 상태, 크기 조절, 내비게이션 데이터까지 한 컴포넌트에서 다루고 있었고, 이 때문에 버그가 잦았다.

앞으로는 사이드바를 완전히 새로 짤 계획이다. 핵심 아이디어는 관심사 분리다. UI 렌더링, 상태 관리, 내비게이션 데이터는 각각 독립된 모듈로 두고, 사이드바 컴포넌트는 이들을 조합하는 역할만 맡도록 설계하려 한다. 이렇게 하면 유지보수 난이도가 크게 낮아지고, 모바일/데스크톱 전환도 훨씬 단순하게 처리할 수 있다.


3.Button.tsx에서 기존 인라인 스타일과 클래스 조합 방식을 커스텀 훅과 스타일 객체로 리팩토링하여 재사용성과 유지보수성을 높였습니다(+sizeStyles, widthStyles, colorStyles). 이 구조 개선이 성능이나 확장성에 어떤 긍정적 영향을 미칠 수 있으며, 어떤 점을 더 보완할 수 있나요?

   *답변:* 버튼은 기존에 인라인 스타일과 클래스 조합으로 작성되어 있었는데, 이 방식은 중복이 많고 새로운 스타일을 추가할 때마다 코드가 점점 복잡해졌다. 그래서 이번에 sizeStyles, widthStyles, colorStyles 같은 객체를 만들고, 이를 커스텀 훅과 조합해서 버튼 스타일을 적용하는 방식으로 리팩토링했다.

이렇게 바꾸고 나니 재사용성이 확실히 높아졌다. 앞으로 버튼 크기나 색상을 확장해야 할 때, 객체에 새로운 속성을 추가하기만 하면 된다. 또, 모든 버튼의 hover나 pressed 상태가 일관되게 적용되므로 UI 통일성도 확보됐다.

성능 측면에서도 긍정적이다. 조건문을 매번 돌려서 스타일을 결정하는 대신, 객체에서 바로 찾아오기 때문에 불필요한 렌더링 로직이 줄어들었다. 다만 아직은 기본적인 스타일만 정리된 상태라, 추후에는 variant 개념(예: primary, secondary, danger 등)을 도입해서 디자인 시스템 수준으로 확장하는 게 좋을 것 같다.', '2025-08-04 16:45:43.088000', '2025-08-04 16:45:43.088000');
INSERT INTO public.devlog (devlog_id, devlog_project_id, user_id, title, content, created_at, updated_at) VALUES (9, 8, 1, '사이드바 UI 개선 및 구조 재설계', e'# 요약

사이드바 폭, 라운드 설정 등 UI 수정

프로필 파트 및 라우팅 기능 미구현 상태 유지

아이콘 및 레이아웃 조정으로 사용자 경험 향상

## 🤔 생각해볼 질문들

1.loggle-front/src/components/ui/sidebar.tsx에서 Sidebar의 variant를 \'sidebar\'에서 \'floating\'으로 변경했고, 이로 인해 레이아웃과 동작 차이를 고려하게 됐습니다. 이 변경으로 사용자 경험과 유지보수성 측면에서 어떤 트레이드오프를 검토했고, 향후 확장성을 위해 어떤 선택이 적합할까요?

   *답변:* 기존 사이드바는 variant="sidebar" 형태로 고정된 레이아웃을 사용했는데, 이번에 floating으로 바꾸면서 레이아웃과 동작 방식의 차이를 체감하게 되었다.

사용자 경험 관점:
floating은 오버레이 형식으로 동작하기 때문에 화면 공간을 덜 차지하고, 모바일 환경에서는 훨씬 직관적인 경험을 제공한다. 반면 sidebar는 항상 고정되어 있어 빠른 접근성이 좋지만, 화면 폭이 좁은 환경에서는 답답하게 느껴질 수 있다.

유지보수성 관점:
floating은 상태 관리(열림/닫힘, 애니메이션 등)에서 복잡성이 추가된다. 반대로 sidebar는 항상 보이는 구조라 상태 관리가 단순하지만, 반응형 확장이 어려운 단점이 있다.

향후 확장성을 고려했을 때, 기본은 floating으로 두되 데스크톱 전용으로 sidebar 모드를 옵션화하는 방식이 적합하다고 본다. 이렇게 하면 사용자 경험과 유지보수성 사이에서 균형을 맞출 수 있다.

2.loggle-front/src/components/app-sidebar.tsx에서 메뉴 항목에 라우팅과 프로필 파트 수정이 필요하다고 판단되어 기존 구조를 변경했으며, 이 과정에서 라우팅 처리와 상태 관리의 복잡성이 증가했습니다. 이 난점을 해결하기 위해 어떤 구조적 또는 설계적 접근 방식을 고려했나요?

   *답변:* app-sidebar.tsx에서는 메뉴 항목에 라우팅과 프로필 파트를 붙이는 과정에서 구조 변경이 필요했다. 문제는 여기서 라우팅 처리와 상태 관리가 동시에 얽히면서 코드 복잡도가 급격히 올라간다는 점이었다.

이를 해결하기 위해 고려한 접근 방식은 다음과 같다:

관심사 분리: 사이드바는 단순히 UI와 메뉴 목록을 렌더링하고, 라우팅은 react-router의 <Link>나 useNavigate 훅으로 처리하도록 분리한다.

프로필 파트 분리: 사용자 정보 영역은 별도 컴포넌트로 만들어 상태 관리와 UI 로직을 최소한만 공유하도록 한다.

상태 관리 일관성: 메뉴 열림/닫힘 같은 UI 상태는 사이드바 내부에서 관리하고, 인증 정보 같은 전역 상태는 Context/Store에서 관리하는 식으로 역할을 나눴다.

이렇게 구조를 나누니 코드 가독성이 좋아지고, 앞으로 기능 확장 시에도 영향 범위가 줄어들 것으로 기대된다.


3.loggle-front/src/components/ui/sidebar.tsx에서 사이드바 폭과 라운드 설정을 변경하여 UI 일관성과 확장성을 높였으며, 이와 함께 사용자 인터랙션 최적화를 위해 어떤 리팩토링 또는 성능 튜닝을 적용할 수 있을까요?

   *답변:* 마지막으로 사이드바의 폭과 라운드를 조정하면서 UI가 훨씬 정돈된 느낌을 줄 수 있었다. 시각적 일관성이 생긴 덕분에 사용자 경험이 개선된 것은 물론, 앞으로 컴포넌트 확장 시에도 공통 스타일을 유지하기 쉬워졌다.

추가로 고려할 수 있는 최적화 방법은 다음과 같다:

애니메이션 튜닝: 열림/닫힘 트랜지션에 transform과 opacity를 활용하면 GPU 가속이 적용되어 성능이 더 부드럽다.

지연 로딩: 사이드바 내부의 무거운 항목(예: 프로필 이미지, 큰 아이콘 등)은 실제로 열릴 때 로드하도록 lazy loading을 적용할 수 있다.

스타일 공통화: 폭과 라운드 값은 CSS 변수나 Tailwind theme에 등록해두면 추후 디자인 변경에도 쉽게 대응할 수 있다.', '2025-08-05 16:49:45.194000', '2025-08-05 16:49:45.194000');
INSERT INTO public.devlog (devlog_id, devlog_project_id, user_id, title, content, created_at, updated_at) VALUES (10, 8, 1, '달력, 사이드바, 공통 컴포넌트 구조 개선', e'# 요약

달력 컴포넌트와 관련 UI 개선 및 기능 추가

사이드바 컴포넌트 구조 분리 및 페이지 레이아웃 수정

공통 버튼 및 폴더 컴포넌트의 스타일 및 구조 정리

## 🤔 생각해볼 질문들

1.loggle-front/src/components/atoms/CatPawBadge.tsx에서 size 옵션을 \'xs\', \'sm\', \'md\'로 분리하여 컴포넌트 재사용성을 높였습니다(+ const sizeClass = { xs: \'w-3 h-3\', sm: \'w-4 h-4\', md: \'w-6 h-6\' };). 이 변경이 스타일 일관성과 유지보수성에 어떤 영향을 미쳤는지, 앞으로 더 개선할 점은 무엇인가요?

   *답변:* 기존에는 고정된 크기로만 표시되던 뱃지를 xs, sm, md 세 가지 옵션으로 분리해, sizeClass 객체에서 스타일을 관리하도록 개선했다.

이 변화 덕분에 스타일의 일관성이 크게 좋아졌다. 이전에는 각기 다른 곳에서 직접 클래스를 조합해야 했지만, 이제는 뱃지를 사용하는 쪽에서 size="sm" 같은 단순한 인터페이스로 크기를 조절할 수 있다. 이는 코드 중복을 줄이고, 컴포넌트를 재사용할 때도 훨씬 직관적이다.

앞으로 더 개선한다면, 색상·테마 같은 속성도 동일한 방식으로 옵션화해 디자인 시스템화를 진행하는 것이 좋겠다. 그렇게 되면 팀 내에서 UI 컴포넌트를 통일된 방식으로 사용할 수 있어 유지보수성이 한층 더 강화될 것이다.

2.loggle-front/src/components/organisms/Calendar.tsx에서 달력 날짜 계산 로직이 복잡하게 구성되어 prevMonthDays, currentMonthDays, nextMonthDays를 별도로 계산합니다(+ firstDay, lastDay, prevMonthLastDay). 이 구조의 난점은 무엇이며, 렌더링 성능이나 가독성을 위해 어떤 리팩토링이 필요하다고 생각하나요?

   *답변:* 현재 달력 컴포넌트는 prevMonthDays, currentMonthDays, nextMonthDays를 각각 계산해서 배열로 합치는 구조다. 이 방식은 직관적이긴 하지만, 코드가 길어지고 가독성이 떨어진다는 단점이 있다. 특히 firstDay, lastDay, prevMonthLastDay 같은 변수를 따로 관리하다 보니, 한눈에 이해하기 어렵고 로직 중복이 발생할 여지가 있다.

이 문제를 풀기 위한 리팩토링 방향은 다음과 같다:

날짜 계산을 전담하는 헬퍼 함수나 훅(useCalendar)으로 분리 → 컴포넌트는 렌더링만 담당하도록 단순화.

렌더링 시점에서 불필요하게 모든 날짜를 다시 계산하지 않도록 메모이제이션(useMemo) 적용.

테스트 가능한 단위로 쪼개서, "주어진 연·월 → 날짜 배열"이라는 입력/출력 구조로 검증 가능하게 만들기.

이렇게 개선하면 렌더링 성능뿐만 아니라 코드 가독성과 테스트 용이성이 모두 올라갈 것이다.

3.loggle-front/src/pages/Home.tsx에서 Calendar 컴포넌트가 onDateSelect과 selectedDate를 하드코딩 없이 유연하게 사용할 수 있도록 구조를 변경했습니다(+ onDateSelect={function (date: Date): void { ... }}). 이 구조 개선이 사용자 경험과 테스트 작성에 어떤 도움을 줄 수 있으며, 추가로 고려할 점은 무엇인가요?

   *답변:* 기존에는 달력에서 날짜 선택을 하드코딩된 방식으로 처리했지만, 이번에 onDateSelect와 selectedDate를 props로 주입하는 구조로 바꿨다.

이 변화는 사용자 경험과 테스트 작성 모두에 긍정적인 영향을 준다.

사용자 경험: 달력을 쓰는 페이지마다 원하는 방식으로 날짜 선택 이벤트를 처리할 수 있다. 예를 들어 일정 추가, 상세 페이지 이동, 하이라이트 표시 등 다양한 시나리오를 같은 컴포넌트로 구현 가능하다.

테스트 용이성: 외부에서 onDateSelect에 더미 함수를 주입해 동작을 검증할 수 있어, 단위 테스트 작성이 쉬워진다.

추가로 고려해야 할 점은, 접근성(A11y)이다. 키보드로 날짜를 탐색하거나 스크린 리더가 날짜를 읽어줄 수 있도록 aria 속성을 넣는다면, UX가 한층 더 좋아질 것이다.', '2025-08-07 16:53:46.827000', '2025-08-07 16:53:46.827000');
INSERT INTO public.devlog (devlog_id, devlog_project_id, user_id, title, content, created_at, updated_at) VALUES (11, 8, 1, 'MSW 구조 손보기, 캘린더 반응형 보강, 도장 데이터 인덱싱', e'# 요약

API Mocking 관련 파일 및 핸들러, 서버 설정 추가 작업 수행

프로젝트 폴더, 캘린더, 개발일지 등 UI 컴포넌트 구조 및 스타일 개선

홈 페이지 데이터 구조 및 반응형, 페이징, 도장 데이터 연동 등 기능 구현

## 🤔 생각해볼 질문들

1.loggle-front/public/mockServiceWorker.js에서 여러 이벤트 핸들러를 분리하여 코드 구조를 개선했고, 이로 인해 유지보수와 확장성이 향상되었습니다(+ addEventListener(\'message\', ...), \'fetch\' 이벤트 핸들러). 이 구조 변경이 비동기 처리와 메시지 전달 신뢰성에 어떤 영향을 미쳤으며, 향후 확장 시 고려할 점은 무엇인가요?

   *답변:* public/mockServiceWorker.js에서 메시지와 fetch 처리를 각각의 리스너로 떼어내니, 흐름이 한눈에 들어오고 비동기 경합도 줄었다. 이전에는 하나의 거대한 리스너에서 분기하느라 메시지 순서가 엇갈리거나, 비동기 처리 중간에 상태가 바뀌어 누락되는 경우를 잡기 어려웠다. 이벤트를 분리하니 메시지→명령 파싱→응답, fetch→매칭→모킹/패스스루가 독립적인 파이프라인이 되어, 각 단계에서 실패를 격리하고 재시도·로깅 기준도 분명해졌다. 결과적으로 postMessage 기반의 질의·응답이 메시지 ID 단위로 상관관계(correlation) 를 유지하기 쉬워졌고, Promise 타임아웃을 둬서 유실 메시지를 빠르게 감지하는 것도 가능해졌다.

다만, 서비스 워커 특유의 생명주기(install/activate)와 탭 간 동기화 이슈는 여전히 신경 써야 한다. 확장을 염두에 두고 다음을 준비해 두는 것이 안전하다. 첫째, 메시지 채널은 message + BroadcastChannel 을 병행해 다중 클라이언트(여러 탭) 환경을 안정화한다. 둘째, 모든 메시지에 증분 ID와 source 태그를 붙여 재귀 브로드캐스트를 방지한다. 셋째, fetch 핸들러 안에서는 모킹 실패 시 명시적 패스스루(원 네트워크로 넘김)와 캐시 무효화 규칙을 분리해 둔다. 넷째, 초기 구동 시점에는 skipWaiting/clients.claim() 과정을 로깅해 새 워커가 즉시 활성화되었는지를 가시화한다. 마지막으로, 라우트가 늘어날 것을 대비해 핸들러 레지스트리(라우트 → 핸들러) 를 테이블로 두고, 핫스왑이 가능하도록 동적 등록/해지를 지원하면 장기 유지보수에 유리하다.

2.loggle-front/src/components/organisms/Calendar.tsx에서 캘린더 UI를 반응형으로 조정하며 min-h 값을 변경했고, 이로 인해 모바일과 데스크탑 환경에서 레이아웃이 깨지거나 겹치는 문제가 발생할 수 있습니다(+ min-h-[40px] lg:min-h-[60px]). 다양한 디바이스 환경에서 일관된 레이아웃을 유지하려면 어떤 난점이 있으며, 이를 해결하기 위한 구체적 방안은 무엇인가요?

   *답변:* min-h-[40px] → lg:min-h-[60px] 식으로 단순한 분기만 두면, 폰트 크기·언어 라인수·주간/월간 뷰 토글에 따라 셀 내용이 넘치고 레이아웃이 흔들린다. 특히 일부 안드로이드 브라우저에서 시스템 글꼴 비율이 다른 경우, 줄바꿈 한 번으로 그리드 높이가 깨지기 쉽다. 캐러셀처럼 상하 스크롤이 얕은 화면에서는 소프트 키보드가 뜰 때도 줄맞춤이 틀어진다.

안정화는 그리드 기준을 콘텐츠가 아니라 “셀 자체”에 두는 것에서 시작한다. 셀 높이를 clamp()로 고정 범위 안에서만 늘어나게 하고, 내부 텍스트는 line-clamp로 자르거나 툴팁/확장 모달로 보낸다. 예를 들면, 한 셀의 블록 높이를 clamp(40px, 7vw, 60px)처럼 정의해 소형 기기에서 최소 가독성을 보장하면서 대형 화면에서 과도하게 커지지 않게 한다. 여기에 그리드 행 높이(grid-auto-rows)를 고정값으로 맞춰 주간·월간 전환 때 리플로우를 최소화하고, 날짜 뱃지나 이벤트 도트는 절대 배치로 올려 본문 흐름을 방해하지 않게 처리한다. 마지막으로, 컨테이너 쿼리(가능하면)나 @supports 분기, 그리고 테스트 매트릭스(소형 iOS/안드 360–414px, 태블릿 768px, 데스크톱 1280/1440px) 를 정해 비주얼 회귀 테스트를 돌리면, 브레이크포인트 변경 시 레이아웃 붕괴를 조기에 잡을 수 있다.

요약하면, “텍스트가 커져도 셀은 흔들리지 않게”를 원칙으로 셀 고정 → 텍스트 축약 → 상세는 오버레이 순으로 책임을 나누는 게 가장 덜 아프다.

3.loggle-front/src/data/catPawStamp.ts에서 도장 데이터를 날짜별 그룹화하는 유틸리티 함수를 도입했고, hasStampOnDate 함수를 통해 특정 날짜 도장 유무를 판단하도록 변경했습니다(+ groupStampsByDate, hasStampOnDate). 이 구조가 데이터 조회 성능이나 코드 간결성에 어떤 영향을 주며, 더 나은 방법이 있다면 무엇인가요?

   *답변:* groupStampsByDate와 hasStampOnDate로 구조를 바꾸면서, 도장 조회가 선형 스캔에서 해시 조회로 바뀌었다. 한 번 그룹화를 끝내면 동일한 날짜 질의는 O(1)에 가깝게 응답하고, 렌더 단계에서는 hasStampOnDate(dateKey)만 부르면 되니 JSX가 훨씬 간결해졌다. 특히 캘린더처럼 많은 날짜 셀을 그릴 때, 이전엔 각 셀마다 필터를 돌렸다면 지금은 사전 계산된 Map/객체를 읽기만 하므로 프레임 드랍이 줄어든다.

더 나은 방법을 꼽자면 두 가지다. 첫째, 그룹화 결과를 메모이즈한다. 원천 데이터가 바뀌지 않았다면 useMemo로 동일 객체를 재사용하고, 날짜 키 생성(YYYY-MM-DD)은 타임존이 포함된 정규화를 거쳐야 한다(로컬/UTC 경계에서 하루가 밀리는 현상 방지). 둘째, 데이터가 커지면 일별 외에 월별 인덱스(예: YYYY-MM → 일 Map) 를 한 겹 더 두어, 해당 월을 렌더할 때 필요한 조각만 메모리에 올린다. 이 방식이면 무한 스크롤이나 월 전환 시 청크 단위 로딩으로 메모리와 초기 계산을 아낄 수 있다. 장기적으로는 스탬프가 시간대별로 겹칠 때를 고려해 dateKey → Set(stampId)처럼 중복 없는 자료구조로 만들어 토글·삭제가 쉬운 형태로 두는 것도 유지보수에 도움이 된다.', '2025-08-09 16:58:05.915000', '2025-08-09 16:58:05.915000');
INSERT INTO public.devlog (devlog_id, devlog_project_id, user_id, title, content, created_at, updated_at) VALUES (12, 8, 1, '구글 로그인 기능 개선 및 관련 구조 정비', e'# 요약

LoginForm 컴포넌트에서 구글 로그인 버튼 UI 변경 및 주석 처리

axios 인스턴스에 withCredentials 옵션 추가와 response 인터셉터 수정

구글 OAuth 콜백 처리용 서버 라우터 및 클라이언트 페이지 로그인 성공 처리 페이지 구현

OAuth 토큰 저장 및 사용자 정보 관리용 Zustand 스토어 업데이트

로그인 후 사용자 정보 요청 및 전역 상태 저장 로직 추가

## 🤔 생각해볼 질문들

1.loggle-front/src/components/organisms/LoginForm.tsx에서 로그인 상태 관리를 위해 기존 주석 처리된 상태와 이벤트 핸들러를 제거하고, 구글 로그인 버튼의 아이콘을 react-icons의 FcGoogle로 대체했습니다. 이 변경이 사용자 경험과 유지보수성에 미치는 영향을 고려할 때, 어떤 선택 기준과 트레이드오프를 검토하셨나요?

   *답변:* 기존에 주석 처리되어 있던 상태 관리 로직과 핸들러를 제거하고, 구글 로그인 버튼 아이콘을 react-icons의 FcGoogle로 교체하였다.

사용자 경험 측면: 구글 아이콘은 사용자에게 익숙하기 때문에 직관적으로 소셜 로그인임을 인식할 수 있었다. 커스텀 아이콘보다 클릭 유도 효과가 높았다.

유지보수 측면: react-icons 라이브러리를 사용함으로써 아이콘 교체와 확장이 용이해졌으며, 팀원들이 동일한 방식으로 적용할 수 있어 일관성을 확보할 수 있었다.

다만 몇 가지 트레이드오프도 존재하였다.

패키지 종속성이 늘어나 번들 크기에 영향을 줄 수 있으므로 트리 셰이킹 여부를 확인해야 했다.

구글 로그인 버튼은 브랜드 가이드라인(색상, 배경 등)을 따르는 것이 권장되므로, 디자인 규정을 준수할 필요가 있었다.

2.loggle-front/src/lib/axios.ts에서 요청 시 토큰 헤더 대신 withCredentials: true로 변경하여 쿠키 기반 인증을 활성화했고, 응답 인터셉터는 상태 코드별 에러 처리로 수정했습니다. 이러한 구조 변경이 인증 흐름과 에러 처리의 복잡성에 어떤 어려움을 초래했고, 이를 해결하기 위해 어떤 방법을 택하셨나요?

   *답변:* 요청 헤더에 토큰을 직접 싣던 방식에서 withCredentials: true로 전환하여 HttpOnly 쿠키 기반 인증을 적용하였다. 이로써 XSS 공격에 대한 노출을 줄일 수 있었고, 프론트엔드에서 토큰을 직접 다루지 않아도 되는 구조가 되었다.

그러나 구조가 단순해진 만큼 새로운 난점도 있었다.

CORS 정합성 문제: 서버에서 Access-Control-Allow-Credentials: true와 정확한 Access-Control-Allow-Origin 설정이 필요하였다.

쿠키 속성 관리: SameSite=None; Secure 설정이 환경별로 다르게 적용되어야 했고, 로컬·개발·운영 환경별 도메인 및 경로를 분리 관리해야 했다.

이 문제를 해결하기 위해 서버 설정을 명확히 분리하였고, 응답 인터셉터에서는 상태 코드별로 에러를 구체적으로 처리하도록 수정하였다.

3.loggle-front/src/pages/loginSuccess.tsx에서 로그인 후 사용자 정보 요청과 전역 상태 저장을 위해 useUserStore와 axios 인스턴스를 활용하는 구조로 변경했습니다. 이 구조 개선이 성능이나 유지보수성에 어떤 이점을 제공하며, 확장성을 높이기 위해 추가로 고려할 수 있는 방법은 무엇인가요?

   *답변:* 로그인 성공 페이지에서는 useUserStore와 axios 인스턴스를 활용하여 사용자 정보를 요청하고, 응답 데이터를 전역 상태로 저장하도록 변경하였다.

이 구조를 통해 다음과 같은 효과를 얻을 수 있었다.

성능 향상: 로그인 직후 사용자 정보를 여러 곳에서 중복 요청하지 않고 전역 상태에서 바로 참조할 수 있었다.

유지보수성: 사용자 정보 관리 로직이 단일 스토어로 통합되어 코드 일관성이 확보되었다.

추가적으로 고려할 수 있는 확장 방안은 다음과 같다.

전역 상태에 토큰 갱신 로직을 포함하여 재발급을 자동으로 처리하는 구조 도입

다중 소셜 로그인 지원을 위한 스토어 구조 확장

사용자 정보 캐싱 및 만료 정책을 설정하여 불필요한 API 호출 최소화', '2025-08-11 17:03:24.628000', '2025-08-11 17:03:24.628000');


-- Stamp
INSERT INTO public.stamp (user_id, devlog_id, created_at, updated_at) VALUES (1, 5, '2025-08-01 15:44:06.489000', '2025-08-01 15:44:06.489000');
INSERT INTO public.stamp (user_id, devlog_id, created_at, updated_at) VALUES (1, 6, '2025-08-02 16:36:19.553000', '2025-08-02 16:36:19.553000');
INSERT INTO public.stamp (user_id, devlog_id, created_at, updated_at) VALUES (1, 7, '2025-08-03 16:40:25.042000', '2025-08-03 16:40:25.042000');
INSERT INTO public.stamp (user_id, devlog_id, created_at, updated_at) VALUES (1, 8, '2025-08-04 16:45:43.088000', '2025-08-04 16:45:43.088000');
INSERT INTO public.stamp (user_id, devlog_id, created_at, updated_at) VALUES (1, 9, '2025-08-05 16:49:45.194000', '2025-08-05 16:49:45.194000');
INSERT INTO public.stamp (user_id, devlog_id, created_at, updated_at) VALUES (1, 10, '2025-08-07 16:53:46.827000', '2025-08-07 16:53:46.827000');
INSERT INTO public.stamp (user_id, devlog_id, created_at, updated_at) VALUES (1, 11, '2025-08-09 16:58:05.915000', '2025-08-09 16:58:05.915000');
INSERT INTO public.stamp (user_id, devlog_id, created_at, updated_at) VALUES (1, 12, '2025-08-11 17:03:24.628000', '2025-08-11 17:03:24.628000');


-- Tag (기존과 중복이 존재할 수 있음)
INSERT INTO public.tag (name) VALUES ('Spring Boot');
INSERT INTO public.tag (name) VALUES ('Docker');
INSERT INTO public.tag (name) VALUES ('Repository');
INSERT INTO public.tag (name) VALUES ('코드 정리');
INSERT INTO public.tag (name) VALUES ('환경설정');
INSERT INTO public.tag (name) VALUES ('클린코드');
INSERT INTO public.tag (name) VALUES ('리팩토링');
INSERT INTO public.tag (name) VALUES ('프로젝트 정리');
INSERT INTO public.tag (name) VALUES ('Java');
INSERT INTO public.tag (name) VALUES ('코드리팩토링');
INSERT INTO public.tag (name) VALUES ('프로젝트정리');
INSERT INTO public.tag (name) VALUES ('코드정리');
INSERT INTO public.tag (name) VALUES ('React');
INSERT INTO public.tag (name) VALUES ('TypeScript');
INSERT INTO public.tag (name) VALUES ('Vite');
INSERT INTO public.tag (name) VALUES ('ESLint');
INSERT INTO public.tag (name) VALUES ('Prettier');
INSERT INTO public.tag (name) VALUES ('프로젝트 초기화');
INSERT INTO public.tag (name) VALUES ('UI/UX');
INSERT INTO public.tag (name) VALUES ('컴포넌트 확장');
INSERT INTO public.tag (name) VALUES ('SEO');
INSERT INTO public.tag (name) VALUES ('컴포넌트 개발');
INSERT INTO public.tag (name) VALUES ('UI 컴포넌트');
INSERT INTO public.tag (name) VALUES ('코드 리팩토링');
INSERT INTO public.tag (name) VALUES ('사이드바');
INSERT INTO public.tag (name) VALUES ('컴포넌트개선');
INSERT INTO public.tag (name) VALUES ('MSW');
INSERT INTO public.tag (name) VALUES ('UI/UX 개선');
INSERT INTO public.tag (name) VALUES ('반응형');
INSERT INTO public.tag (name) VALUES ('상태관리');
INSERT INTO public.tag (name) VALUES ('Zustand');
INSERT INTO public.tag (name) VALUES ('Axios');
INSERT INTO public.tag (name) VALUES ('OAuth2');
INSERT INTO public.tag (name) VALUES ('API 연동');
INSERT INTO public.tag (name) VALUES ('인증 흐름');


-- Devlog Tag
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (5, 13);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (5, 14);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (5, 15);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (5, 16);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (5, 17);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (5, 18);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (6, 13);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (6, 14);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (6, 19);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (6, 20);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (7, 13);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (7, 14);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (7, 21);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (7, 22);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (8, 14);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (8, 23);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (8, 13);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (8, 24);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (9, 13);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (9, 14);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (9, 19);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (9, 25);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (9, 26);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (10, 13);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (10, 19);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (10, 26);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (11, 13);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (11, 27);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (11, 28);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (11, 29);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (11, 30);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (12, 13);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (12, 14);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (12, 31);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (12, 32);
INSERT INTO public.devlog_tag (devlog_id, tag_id) VALUES (12, 33);

-- Favorite
INSERT INTO public.devlog_favorite (user_id, devlog_id, created_at, updated_at) VALUES (1, 12, '2025-08-16 17:09:30.443686', '2025-08-16 17:09:30.443686');
INSERT INTO public.devlog_favorite (user_id, devlog_id, created_at, updated_at) VALUES (1, 9, '2025-08-16 17:09:36.259116', '2025-08-16 17:09:36.259116');
INSERT INTO public.devlog_favorite (user_id, devlog_id, created_at, updated_at) VALUES (1, 7, '2025-08-16 17:09:41.418868', '2025-08-16 17:09:41.418868');
INSERT INTO public.devlog_favorite (user_id, devlog_id, created_at, updated_at) VALUES (1, 4, '2025-08-16 17:09:46.427749', '2025-08-16 17:09:46.427749');

-- Retrospetive Folder
INSERT INTO public.retrospective_folder (retro_project_id, title, description, template, created_at, updated_at) VALUES (1, '1주차 회고', '', 'TIL', '2025-08-16 17:11:57.044579', '2025-08-16 17:11:57.044579');
INSERT INTO public.retrospective_folder (retro_project_id, title, description, template, created_at, updated_at) VALUES (1, '2주차 회고', '', 'TIL', '2025-08-16 17:12:32.239358', '2025-08-16 17:12:32.239358');
INSERT INTO public.retrospective_folder (retro_project_id, title, description, template, created_at, updated_at) VALUES (1, '3주차 회고', '', 'KPT', '2025-08-16 17:13:41.151876', '2025-08-16 17:13:41.151876');
INSERT INTO public.retrospective_folder (retro_project_id, title, description, template, created_at, updated_at) VALUES (1, '4주차 회고', '', 'CSS', '2025-08-16 17:14:52.301451', '2025-08-16 17:14:52.301451');
INSERT INTO public.retrospective_folder (retro_project_id, title, description, template, created_at, updated_at) VALUES (1, '5주차 회고', '', 'NONE', '2025-08-16 17:15:26.049130', '2025-08-16 17:15:26.049130');

-- Retrospect
INSERT INTO public.retrospect (retro_project_id, retro_folder_id, user_id, content, created_at, updated_at) VALUES (1, 2, 1, '{"today":"- 프론트엔드 프로젝트 초기 세팅 과정에서 App.tsx의 불필요한 viteLogo 임포트를 제거하고 폴더 구조와 환경설정을 정리함으로써 번들 크기와 빌드 성능을 최적화하는 작업을 수행했다.\n- ESLint와 Prettier, Vite 환경설정을 구성하며, 규칙 충돌 방지와 성능 향상을 위해 캐시 적용 및 overrides 전략을 도입하는 등 규칙 관리 방식을 개선하였다.\n- 홈과 마이페이지 UI 구조를 반응형으로 개선하기 위해 모바일과 데스크톱 전용 사이드바 컴포넌트를 별도로 분리했고, 상태관리와 렌더링 로직의 복잡성을 줄이기 위해 미디어쿼리와 커스텀 훅을 활용하여 구조적 안정성을 확보하였다.\n- 모바일과 데스크톱 레이아웃 분리 후, 각기 다른 상태와 이벤트 핸들러를 관리하는 방식에 대해 고민하며, 뷰포트 크기 감지와 자동 상태 초기화를 구현하여 상태 불일치 문제를 해결하였다.\n- Button 컴포넌트의 다양한 스타일을 colorStyles 객체로 통합하여 hover/pressed 상태를 일관성 있게 관리하는 리팩토링을 진행했고, 이후 확장성을 위해 variant와 size 속성을 도입하는 방안을 고려하였다.","insight":"- 컴포넌트와 구조를 분리하는 것이 유지보수성과 확장성에 큰 도움이 된다는 것을 다시 한번 확인했다. 특히 모바일과 데스크톱 UI를 별도 컴포넌트로 나누면, 각각의 특수한 요구사항에 맞춰 로직을 독립적으로 관리할 수 있어 유지보수와 테스트가 훨씬 용이하다.\n- 환경설정과 규칙 관리를 체계화하는 것이 프로젝트의 성장과 함께 발생하는 복잡성을 줄이는 핵심임을 깨달았다. ESLint와 Prettier, Vite의 최적화 전략을 적용하면 빌드 속도와 개발 편의성을 동시에 향상할 수 있다.\n- 상태 관리를 뷰포트 크기 감지와 연계해서 처리하는 방식이, 반응형 UI에서 상태 불일치 문제를 해결하는 효과적인 방법임을 경험했다. 이를 통해 모바일/데스크톱 간 전환 시 일관된 UI 경험을 제공할 수 있었다.\n- CSS-in-JS 또는 객체 기반 스타일링에서 상태별 스타일 관리를 중앙화하면, 유지보수와 확장에 유리하며, 클래스 조합 방식을 활용하는 것도 성능 향상에 도움이 된다는 점을 배웠다.","learned":"- Vite 환경에서 ESLint와 Prettier를 함께 사용할 때, `eslint --cache` 옵션을 적용하면 불필요한 재검사를 줄여 빌드와 린트 속도를 크게 향상시킬 수 있음을 알게 됐다.\n- 반응형 UI를 구현할 때, 조건문과 미디어쿼리를 한 컴포넌트 내에서 분리하는 대신, 모바일과 데스크톱 전용 컴포넌트를 별도 만들어 각각의 특수 로직과 상태를 분리하는 것이 유지보수와 확장에 유리하다는 것을 배웠다.\n- 버튼 스타일링에서 colorStyles와 같은 객체로 상태별 스타일을 정의할 때, className 조합과 조건부 렌더링을 조합하는 방식을 활용하면, 성능 저하 없이 일관성 있는 UI를 유지할 수 있다는 점을 익혔다. 또한, variant와 size 같은 속성을 도입해 추상화하면 확장성이 더욱 좋아진다."}', '2025-08-16 17:11:57.049963', '2025-08-16 17:11:57.049963');
INSERT INTO public.retrospect (retro_project_id, retro_folder_id, user_id, content, created_at, updated_at) VALUES (1, 3, 1, '{"today":"- App.tsx의 구조를 단순화하여 Router만 렌더링하는 방식으로 변경하면서, 컴포넌트 구조와 상태 관리 방식을 재설계함\n- SEO.tsx 컴포넌트를 새로 만들어 Helmet을 활용한 메타 태그 관리 방식을 도입했고, 기본값과 페이지별 커스터마이징 기능을 구현함\n- 기존의 SEO 태그 관리 방식을 오픈 그래프, 트위터 카드 태그까지 포함하는 통합 구조로 개선하여 일관성과 확장성을 높였음\n- app-sidebar.tsx의 복잡한 UI 코드를 삭제하고 구조를 비워둠으로써, 이후 관심사 분리와 관심사에 따른 재구성 계획을 세움\n- Button.tsx에서 인라인 스타일과 클래스 조합 방식을 커스텀 훅과 스타일 객체로 리팩토링하여 재사용성과 유지보수성을 향상시킴","insight":"- 컴포넌트 구조를 단순화하고 관심사를 분리하는 것이 유지보수와 확장성에 큰 도움을 준다는 것을 다시 한번 실감함\n- Helmet을 이용한 SEO 메타 태그 관리는 일관성 확보와 페이지별 커스터마이징에 효과적이지만, SSR 환경에서는 더 강력한 SEO 효과를 위해 서버사이드 렌더링 도입이 필요하다는 점을 깨달음\n- UI 컴포넌트의 구조 개선은 재사용성과 확장성을 높이면서도, 스타일 관리의 통일성을 확보하는 중요한 방법임을 확인함","learned":"- React Helmet을 활용한 동적 메타 태그 구성 방법과, 기본값과 페이지별 커스터마이징을 동시에 지원하는 설계 기법\n- 관심사 분리 원칙에 따라 컴포넌트와 상태 관리 구조를 설계하는 방법, 특히 레이아웃과 UI 상태를 분리하는 전략\n- 스타일 객체와 커스텀 훅을 이용한 재사용 가능한 UI 컴포넌트 개발 방법, 이를 통해 조건부 스타일 적용과 확장성을 동시에 확보하는 노하우"}', '2025-08-16 17:12:32.241500', '2025-08-16 17:12:32.241500');
INSERT INTO public.retrospect (retro_project_id, retro_folder_id, user_id, content, created_at, updated_at) VALUES (1, 4, 1, '{"keep":"- UI 수정과 레이아웃 조정을 통해 사용자 경험을 향상시킨 점\n- 사이드바 폭과 라운드 설정을 일관성 있게 관리하며 UI 일관성을 높인 점\n- 컴포넌트 구조를 분리하고 스타일 공통화를 통해 유지보수성을 강화한 점","problem":"- floating 사이드바는 상태 관리와 확장성 측면에서 복잡성이 증가하는 트레이드오프가 존재함\n- 라우팅과 프로필 파트 구조 변경 시 코드의 복잡성과 얽힘이 발생하여 유지보수 난이도가 높아짐\n- 달력 날짜 계산 로직이 복잡하고 중복이 발생하여 가독성과 성능 저하 가능성이 존재함","try":"- 데스크톱에서는 sidebar, 모바일에서는 floating 등 반응형 옵션을 선택할 수 있도록 사용자 설정 기능을 도입한다\n- 라우팅과 상태 관리를 관심사별로 분리하는 구조를 정립해, 코드의 모듈화와 확장성을 높인다\n- 달력 날짜 계산을 헬퍼 함수 또는 커스텀 훅으로 분리하고, React의 useMemo를 활용해 성능 최적화를 진행한다"}', '2025-08-16 17:13:41.153420', '2025-08-16 17:13:41.153420');
INSERT INTO public.retrospect (retro_project_id, retro_folder_id, user_id, content, created_at, updated_at) VALUES (1, 5, 1, '{"continue":"- 이벤트 핸들러를 분리하여 mockServiceWorker 구조를 개선하는 습관을 유지하기\n- 반응형 레이아웃에서 셀 높이와 그리드 설정을 체계적으로 조정하는 방식을 계속 적용하기\n- 전역 상태와 API 요청 로직을 명확히 분리하고 일관된 패턴으로 유지하기","stop":"- 메시지 핸들러와 fetch 이벤트를 한데 묶어 복잡하게 관리하는 방식을 멈추기\n- 레이아웃 깨짐 문제를 무작정 단순 분기만으로 해결하려는 태도를 멈추기\n- 인증 토큰을 요청 헤더에 직접 넣던 방식을 계속 사용하는 습관","start":"- 다양한 디바이스와 환경별 레이아웃 테스트를 자동화하는 방식을 도입하기\n- 캘린더 데이터의 도장 유무 판단을 위한 구조를 메모이제이션으로 최적화하기\n- OAuth2 기반 로그인 후 사용자 정보와 토큰 갱신 로직을 통합하는 확장 구조를 설계하기"}', '2025-08-16 17:14:52.302997', '2025-08-16 17:14:52.302997');
INSERT INTO public.retrospect (retro_project_id, retro_folder_id, user_id, content, created_at, updated_at) VALUES (1, 6, 1, '{"Q1":"이번 개발 기간 동안 가장 뿌듯했던 순간은?","A1":"API 설계 방식을 POST로 변경하여 역할 분담을 명확히 한 순간이 가장 뿌듯했다.\n이를 통해 클라이언트는 트리거 역할만 수행하고, 서버는 인증과 사용자 정보 업데이트를 책임지도록 재설계할 수 있었다.\n이로 인해 보안성과 확장성이 크게 향상된 것을 실감하였다.","Q2":"예상보다 시간이 많이 걸린 작업과 그 이유는?","A2":"axiosResponse 인터셉터에서 401 에러 처리와 재발급 로직 구현이 예상보다 오래 걸렸다.\n경합 문제, 무한루프 방지, 쿠키 환경설정, 요청 재시도 등 복잡한 예외 상황들을 고려해야 했기 때문이다.\n이 문제들을 해결하기 위해 재발급 상태를 관리하는 플래그와 별도 클라이언트를 도입하여 신뢰성을 높였다.","Q3":"팀원들과의 협업에서 배운 점은?","A3":"서버 주도 신호와 상태 기계 설계를 통해 협업의 일관성을 높일 수 있다는 점을 배웠다.\n구글 로그인 후 상태별 흐름을 명확히 정의하고, MSW 핸들러로 시나리오별 모킹을 구성한 사례가 있었다.\n앞으로는 이러한 설계 원칙을 공유하여, 더 체계적이고 확장 가능한 협업 방식을 유지하려고 한다."}', '2025-08-16 17:15:26.051216', '2025-08-16 17:15:26.051216');
