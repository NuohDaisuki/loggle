import js from '@eslint/js'; // JS 기본 규칙
import globals from 'globals'; // 브라우저 전역 변수 설정
import react from 'eslint-plugin-react'; // React용 ESLint 플러그인
import reactHooks from 'eslint-plugin-react-hooks'; // React Hooks 규칙 플러그인
import reactRefresh from 'eslint-plugin-react-refresh'; // Fast Refresh 지원
import prettierPlugin from 'eslint-plugin-prettier'; // Prettier와 ESLint 연동
import simpleImportSort from 'eslint-plugin-simple-import-sort'; // import/export 정렬 플러그인
import tseslint from 'typescript-eslint'; // typescript-eslint 설정 도우미
import { globalIgnores } from 'eslint/config'; // 검사 제외 경로 설정

export default tseslint.config([
  globalIgnores(['dist']), // dist 폴더는 ESLint 검사에서 제외
  {
    files: ['**/*.{ts,tsx}'], // 검사 대상 파일: TS/TSX
    extends: [
      js.configs.recommended, // JS 기본 권장 규칙
      tseslint.configs.recommended, // TS 권장 규칙
      reactHooks.configs['recommended-latest'], // 최신 React Hooks 권장 규칙
      reactRefresh.configs.vite, // Vite 환경에서의 Fast Refresh 규칙
    ],
    languageOptions: {
      ecmaVersion: 2020, // ECMAScript 2020 문법 지원
      globals: globals.browser, // 브라우저 전역 변수 허용
      parser: tseslint.parser, // TypeScript용 파서 설정
    },
    settings: {
      react: { version: '18.3' }, // 사용 중인 React 버전 명시
    },
    plugins: {
      react, // React 플러그인 등록
      'react-hooks': reactHooks, // Hooks 플러그인 등록
      'react-refresh': reactRefresh, // Fast Refresh 플러그인 등록
      prettier: prettierPlugin, // Prettier 플러그인 등록
      'simple-import-sort': simpleImportSort, // import/export 정렬 플러그인 등록
    },
    rules: {
      ...reactHooks.configs.recommended.rules, // Hooks 관련 권장 룰 적용
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }], // HMR 안정성 확보
      'simple-import-sort/imports': 'error', // import 정렬 강제
      'simple-import-sort/exports': 'error', // export 정렬 강제
      'prettier/prettier': 'error', // Prettier 포맷 위반 시 에러 처리
    },
  },
]);