# Loggle Frontend

Loggle 프론트엔드 개발을 위한 프로젝트 폴더입니다.

## 기술스택

- `React` + `Vite` + `TypeScript`
- `Tailwind CSS`: 스타일링
- `Zustand`: 글로벌 상태 관리
- `Axios`: API 통신
- `msw`: API Mocking Test

## 실행 방법

- 최초 실행 시

```bash
cd front-end          # 루트 디렉토리로 이동

npm install              # 최초 1회만 실행 (의존성 설치)
npm run dev              # 개발 서버 실행
```

## 개발 서버

- 기본 주소: http://localhost:5173
- 포트는 `vite.config.ts`에서 변경 가능

## Vscode 추천 확장

- ESLint
- Prettier
- Tailwind CSS IntelliSense

## 프로젝트 구조

```bash
src/
├── components/                # 재사용성 기준으로 분리된 컴포넌트
│   ├── atoms/                 # 버튼, 라벨, 인풋 등 최소 단위
│   ├── molecules/             # atom들의 조합 (예: 인풋+버튼)
│   ├── organisms/             # 복잡한 UI 구조 (예: 로그인 폼)
│   └── templates/             # 페이지 레이아웃 구조
├── pages/                     # 실제 라우팅 단위
│
├── stores/                    # Zustand 등 전역 상태관리 (기존 sample.store.ts 등 통합)
├── apis/                      # API 호출 함수 정리
│   └── user.api.ts            # getUserById, updateUser 등
├── services/                  # API 호출을 포함한 비즈니스 흐름을 구성
│   └── user.service.ts        # getUserProfile, isUserLoggedIn 등
├── types/                     # 전역 타입 정의
├── lib/                       # axios 인스턴스 등 유틸
├── styles/                    # global.css, tailwind.css 등
├── routes/                    # App.tsx에서 분리된 라우팅 정의
├── utils/                     # 단순 유틸리티 함수 모음 (숫자 계산, 문자열 처리 등)
├── App.tsx
└── main.tsx
```

## 코드 규칙

### 네이밍

- 컴포넌트 파일명: `UpperCamelCase.tsx`
- 그 외(함수, 폴더 등): `lowerCamelCase`

### 함수 정의

- 함수 표현식으로 통일

```tsx
// ✅ 함수 표현식
const Component = () => {};

// ❌ 함수 선언문
function Component() {}
```

# Loggle 프론트엔드 애플리케이션

이 디렉토리에는 Loggle의 React/Vite 프론트엔드 애플리케이션이 포함되어 있습니다.

## Docker 사용법 (Docker Compose를 통한 통합 관리)

이 애플리케이션은 프로젝트 루트 디렉토리의 `docker-compose.dev.yml` 파일을 통해 백엔드 애플리케이션과 함께 관리됩니다.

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
