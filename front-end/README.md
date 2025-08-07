# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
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
