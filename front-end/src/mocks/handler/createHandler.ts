// src/mocks/handlers.ts
import { http, HttpResponse } from 'msw';

// 기존 모킹 데이터 재사용
const mockDevlogDetails = [
  {
    devlogProjectId: 1,
    devlogId: 1,
    projectName: 'Project 1',
    title: 'API 테스트 지원 - RestAssured 적용',
    tags: ['REST', 'TEST', 'ATDD'],
    content: `## 1차: Jest와 RTL을 사용하여 뎊대의 유닛 테스트 구성

REST API의 테스트를 위해 **RestAssured**를 적용했습니다.
Jest + RTL의 조합으로 테스트를 작성하여 API의 신뢰성을 높였습니다.

### 주요 변경사항:
- 기존 수동 테스트를 자동화
- 응답 검증 로직 추가
- 에러 케이스 테스트 보강

\`\`\`javascript
describe('API 테스트', () => {
  test('유저 목록 조회', async () => {
    const response = await fetch('/api/users');
    expect(response.status).toBe(200);
  });
});
\`\`\`

## 2차: 각자 맞담한 대상자 업무 설계

각자 담당 영역에 따른 테스트 설계를 완료했습니다.

### 담당 업무:
1. **프론트엔드**: 컴포넌트 단위 테스트
2. **백엔드**: API 엔드포인트 테스트  
3. **데이터베이스**: 쿼리 성능 테스트`,
    isFavorite: true,
    createdAt: '2024-07-22',
    updatedAt: '2024-07-22',
  },
  {
    devlogProjectId: 1,
    devlogId: 2,
    projectName: 'Project 1',
    title: '프론트엔드 컴포넌트 리팩토링',
    tags: ['React', 'Refactoring', 'Component'],
    content: `# 프론트엔드 컴포넌트 리팩토링

## 리팩토링 목표
재사용 가능한 컴포넌트 아키텍처 구축을 통해 코드의 일관성과 유지보수성을 높이고자 했습니다.

### 주요 변경사항
- Atomic Design 패턴 적용
- Props 인터페이스 표준화
- 공통 스타일 컴포넌트 분리

\`\`\`tsx
// Before
const Button = ({ text, onClick }) => (
  <button onClick={onClick}>{text}</button>
);

// After
interface ButtonProps {
  children: React.ReactNode;
  variant: 'primary' | 'secondary';
  onClick: () => void;
}

const Button: React.FC<ButtonProps> = ({ children, variant, onClick }) => (
  <button className={\`btn btn-\${variant}\`} onClick={onClick}>
    {children}
  </button>
);
\`\`\`

## 성과
- 코드 재사용성 30% 향상
- 개발 시간 20% 단축
- 버그 발생률 15% 감소`,
    isFavorite: false,
    createdAt: '2024-07-21',
    updatedAt: '2024-07-21',
  },
  {
    devlogProjectId: 2,
    devlogId: 3,
    projectName: 'Project 2',
    title: 'Spring Security JWT 구현',
    tags: ['Spring', 'Security', 'JWT'],
    content: `# Spring Security JWT 토큰 인증 구현

## 구현 배경
기존 세션 기반 인증에서 확장성과 성능을 위해 JWT 토큰 기반 인증으로 전환했습니다.

### JWT 토큰 생성 로직
\`\`\`java
@Service
public class JwtTokenProvider {
    private final String secretKey = "mySecretKey";
    private final long tokenValidityInMilliseconds = 3600000; // 1시간

    public String generateToken(Authentication authentication) {
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        Date expiryDate = new Date(System.currentTimeMillis() + tokenValidityInMilliseconds);

        return Jwts.builder()
                .setSubject(userPrincipal.getUsername())
                .setIssuedAt(new Date())
                .setExpiration(expiryDate)
                .signWith(SignatureAlgorithm.HS512, secretKey)
                .compact();
    }
}
\`\`\`

## 보안 강화 사항
- CORS 정책 설정
- XSS 방지 헤더 추가
- 토큰 만료 시간 관리`,
    isFavorite: true,
    createdAt: '2024-07-20',
    updatedAt: '2024-07-20',
  },
];

export default [
  // 개발일지 목록 조회
  // http.get('/api/v1/devlogs', ({ request }) => {
  //   const url = new URL(request.url);
  //   const projectId = url.searchParams.get('projectId');
  //   const keyword = url.searchParams.get('keyword');

  //   let filteredData = mockDevlogDetails;

  //   if (projectId) {
  //     filteredData = filteredData.filter(
  //       (item) => item.devlogProjectId === Number(projectId)
  //     );
  //   }

  //   if (keyword) {
  //     const searchTerm = keyword.toLowerCase();
  //     filteredData = filteredData.filter(
  //       (item) =>
  //         item.title.toLowerCase().includes(searchTerm) ||
  //         item.content.toLowerCase().includes(searchTerm)
  //     );
  //   }

  //   return HttpResponse.json({
  //     message: '개발일지 목록 조회 성공',
  //     data: filteredData.map((item) => ({
  //       devlogProjectId: item.devlogProjectId,
  //       devlogId: item.devlogId,
  //       title: item.title,
  //       contents: item.content.substring(0, 100),
  //       tags: item.tags,
  //       is_favorite: item.isFavorite,
  //       createdAt: item.createdAt,
  //       updatedAt: item.updatedAt,
  //     })),
  //   });
  // }),

  // 개발일지 상세 조회
  http.get('/api/v1/devlogs/:devlogId', ({ params }) => {
    const devlogId = Number(params.devlogId);
    const devlog = mockDevlogDetails.find((d) => d.devlogId === devlogId);

    if (!devlog) {
      return new HttpResponse(null, {
        status: 404,
        statusText: 'Not Found',
      });
    }

    return HttpResponse.json({
      message: '개발일지 조회 성공',
      data: devlog,
    });
  }),

  // 개발일지 수정
  http.put('/api/v1/devlogs/:devlogId', async ({ params, request }) => {
    const devlogId = Number(params.devlogId);

    const updateData = (await request.json()) as Partial<{
      title: string;
      content: string;
      tags: string[];
    }>;

    const devlogIndex = mockDevlogDetails.findIndex(
      (d) => d.devlogId === devlogId
    );

    if (devlogIndex === -1) {
      return new HttpResponse(null, {
        status: 404,
        statusText: 'Not Found',
      });
    }

    // 데이터 업데이트
    mockDevlogDetails[devlogIndex] = {
      ...mockDevlogDetails[devlogIndex],
      ...updateData,
      updatedAt: new Date().toISOString().split('T')[0],
    };

    return HttpResponse.json({
      message: '개발일지 수정 성공',
      data: null,
    });
  }),

  // 개발일지 삭제
  http.delete('/api/v1/devlogs/:devlogId', ({ params }) => {
    const devlogId = Number(params.devlogId);
    const devlogIndex = mockDevlogDetails.findIndex(
      (d) => d.devlogId === devlogId
    );

    if (devlogIndex === -1) {
      return new HttpResponse(null, {
        status: 404,
        statusText: 'Not Found',
      });
    }

    mockDevlogDetails.splice(devlogIndex, 1);

    return HttpResponse.json({
      message: '개발일지 삭제 성공',
      data: null,
    });
  }),

  // 즐겨찾기 토글
  http.post('/api/v1/devlogs/:devlogId/favorite', ({ params }) => {
    const devlogId = Number(params.devlogId);
    const devlogIndex = mockDevlogDetails.findIndex(
      (d) => d.devlogId === devlogId
    );

    if (devlogIndex === -1) {
      return new HttpResponse(null, {
        status: 404,
        statusText: 'Not Found',
      });
    }

    mockDevlogDetails[devlogIndex].isFavorite =
      !mockDevlogDetails[devlogIndex].isFavorite;

    return HttpResponse.json({
      message: '즐겨찾기 상태가 변경되었습니다.',
      data: null,
    });
  }),

  // AI 콘텐츠 생성
  http.post('/api/v1/devlogs/ai-preview', () => {
    return HttpResponse.json({
      message: '개발일지 생성 및 AI 요약/질문 완료',
      data: {
        tags: ['React', 'Testing'],
        questions: [
          '오늘 배운 것 중 가장 인상깊었던 것은?',
          'React Testing에서 어려웠던 점은?',
        ],
        summary: [
          '오늘은 React Testing Library와 Jest를 활용한 컴포넌트 테스트 방법을 학습했습니다.',
          'Mock 함수를 사용하여 외부 API 호출을 테스트하는 방법을 익혔습니다.',
          '사용자 이벤트 시뮬레이션을 통해 실제 사용자 경험과 유사한 테스트를 작성했습니다.',
          '테스트 커버리지 향상을 위한 다양한 엣지 케이스 처리 방법을 배웠습니다.',
          '비동기 작업이 포함된 컴포넌트의 테스트 작성 시 주의사항을 파악했습니다.',
          '테스트 코드의 가독성과 유지보수성을 높이는 리팩토링 기법을 적용했습니다.',
        ],
      },
    });
  }),

  // 추가 질문 생성
  http.post('/api/v1/devlogs/questions', () => {
    return HttpResponse.json({
      message: '질문 생성 성공',
      data: {
        question: '이 기술을 실제 프로젝트에 어떻게 적용할 수 있을까요?',
      },
    });
  }),

  // 개발일지 저장
  http.post('/api/v1/devlogs', () => {
    return HttpResponse.json({
      message: '개발일지 저장 성공',
      data: {
        devlogId: 123,
      },
    });
  }),
];
