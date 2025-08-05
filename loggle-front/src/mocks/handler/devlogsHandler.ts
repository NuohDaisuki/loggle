import { HttpResponse, http } from 'msw';

export interface DevLog {
  id: number;
  title: string;
  hashtags: string[];
  createdAt: string;
  isFavorite: boolean;
  favoriteId?: number | null; // API 연동용 필드(미리 추가 권장)
}

export const exampleLogs: DevLog[] = [
  {
    id: 1,
    title: 'React 상태관리 알아보기',
    hashtags: ['React', '상태관리', 'Zustand'],
    createdAt: '2023-07-29',
    isFavorite: true,
    favoriteId: 101,
  },
  {
    id: 2,
    title: 'Tailwind CSS 커스텀 변수 사용법',
    hashtags: ['Tailwind', 'CSS', '디자인시스템'],
    createdAt: '2023-07-25',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 3,
    title: 'TypeScript 기초 문법 정리',
    hashtags: ['TypeScript', '타입', '기초'],
    createdAt: '2023-07-20',
    isFavorite: true,
    favoriteId: 102,
  },
  {
    id: 4,
    title: 'React Query를 활용한 서버 상태 관리',
    hashtags: ['React Query', '서버상태', 'API'],
    createdAt: '2023-07-18',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 5,
    title: 'Vite와 ESLint 환경 구축',
    hashtags: ['Vite', 'ESLint', '환경설정'],
    createdAt: '2023-07-15',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 6,
    title: 'Next.js Dynamic Routing',
    hashtags: ['Next.js', '라우팅', '동적라우팅'],
    createdAt: '2023-07-10',
    isFavorite: true,
    favoriteId: 103,
  },
  {
    id: 7,
    title: 'JavaScript 비동기 처리 이해하기',
    hashtags: ['JavaScript', '비동기', 'Promise'],
    createdAt: '2023-07-05',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 8,
    title: 'React 컴포넌트 최적화 전략',
    hashtags: ['React', '최적화', '성능'],
    createdAt: '2023-07-02',
    isFavorite: true,
    favoriteId: 104,
  },
  {
    id: 9,
    title: 'CSS Grid와 Flexbox 비교 분석',
    hashtags: ['CSS', 'Grid', 'Flexbox'],
    createdAt: '2023-06-28',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 10,
    title: '테스트 자동화 도구 Jest 사용법',
    hashtags: ['Jest', '테스트', '자동화'],
    createdAt: '2023-06-25',
    isFavorite: true,
    favoriteId: 105,
  },
  {
    id: 11,
    title: 'ESLint와 Prettier로 코드 품질 관리',
    hashtags: ['ESLint', 'Prettier', '코드품질'],
    createdAt: '2023-06-20',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 12,
    title: 'GraphQL 기본 개념과 활용',
    hashtags: ['GraphQL', 'API', 'Query'],
    createdAt: '2023-06-18',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 13,
    title: 'Redux Toolkit 사용해보기',
    hashtags: ['Redux', 'RTK', '상태관리'],
    createdAt: '2023-06-15',
    isFavorite: true,
    favoriteId: 106,
  },
  {
    id: 14,
    title: 'Web Accessibility 이해하기',
    hashtags: ['Accessibility', '웹접근성'],
    createdAt: '2023-06-12',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 15,
    title: 'Docker를 활용한 개발 환경 구축',
    hashtags: ['Docker', '환경', '컨테이너'],
    createdAt: '2023-06-10',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 16,
    title: 'React Hook 상세 분석',
    hashtags: ['React', 'Hook', '컴포넌트'],
    createdAt: '2023-06-05',
    isFavorite: true,
    favoriteId: 107,
  },
  {
    id: 17,
    title: 'CSS Animation 기초부터 실전까지',
    hashtags: ['CSS', 'Animation', '디자인'],
    createdAt: '2023-06-01',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 18,
    title: 'Jest와 Testing Library로 테스트 작성하기',
    hashtags: ['Jest', 'Testing Library', '테스트'],
    createdAt: '2023-05-28',
    isFavorite: true,
    favoriteId: 108,
  },
  {
    id: 19,
    title: 'Microfrontend Architecture 소개',
    hashtags: ['Microfrontend', 'Architecture'],
    createdAt: '2023-05-25',
    isFavorite: false,
    favoriteId: null,
  },
  {
    id: 20,
    title: 'React와 TypeScript 프로젝트 구조 설계',
    hashtags: ['React', 'TypeScript', '프로젝트'],
    createdAt: '2023-05-20',
    isFavorite: true,
    favoriteId: 109,
  },
];

const devlogsHandler = [
  http.get('http://localhost:8080/posts', () => {
    return HttpResponse.json({ exampleLogs });
  }),
];

export default devlogsHandler;
