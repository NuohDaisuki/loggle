// mocks/logapi.ts
export interface DevlogItem {
  devlogProjectId: number;
  devlogId: number;
  title: string;
  contents: string;
  tags: string[];
  is_favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DevlogDetail {
  devlogProjectId: number;
  devlogId: number;
  projectName: string;
  title: string;
  tags: string[];
  content: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DevlogUpdateRequest {
  title: string;
  tags: string[];
  content: string;
}

export interface ApiResponse<T> {
  message: string;
  data: T;
}

// 모킹 데이터 (상세 조회용)
const mockDevlogDetails: DevlogDetail[] = [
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

class LogApi {
  // 개발일지 목록 조회
  async getDevlogs(params?: {
    projectId?: number;
    startDate?: string;
    endDate?: string;
    keyword?: string;
    sort?: 'asc' | 'desc';
  }): Promise<ApiResponse<DevlogItem[]>> {
    // 모킹 구현
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockData: DevlogItem[] = [
          {
            devlogProjectId: 1,
            devlogId: 1,
            title: 'API 테스트 지원 - RestAssured 적용',
            contents: 'REST API의 테스트를 위해 RestAssured를 적용했습니다.',
            tags: ['REST', 'TEST', 'ATDD'],
            is_favorite: true,
            createdAt: '2024-07-22',
            updatedAt: '2024-07-22',
          },
          {
            devlogProjectId: 1,
            devlogId: 2,
            title: '프론트엔드 컴포넌트 리팩토링',
            contents: '재사용 가능한 컴포넌트로 리팩토링을 진행했습니다.',
            tags: ['React', 'Refactoring', 'Component'],
            is_favorite: false,
            createdAt: '2024-07-21',
            updatedAt: '2024-07-21',
          },
          {
            devlogProjectId: 2,
            devlogId: 3,
            title: 'Spring Security JWT 구현',
            contents: 'JWT 토큰 기반 인증 시스템을 구현했습니다.',
            tags: ['Spring', 'Security', 'JWT'],
            is_favorite: true,
            createdAt: '2024-07-20',
            updatedAt: '2024-07-20',
          },
        ];

        // 필터링 적용
        let filteredData = [...mockData];
        if (params?.projectId) {
          filteredData = filteredData.filter(
            (item) => item.devlogProjectId === params.projectId
          );
        }
        if (params?.keyword) {
          const keyword = params.keyword.toLowerCase();
          filteredData = filteredData.filter(
            (item) =>
              item.title.toLowerCase().includes(keyword) ||
              item.contents.toLowerCase().includes(keyword) ||
              item.tags.some((tag) => tag.toLowerCase().includes(keyword))
          );
        }
        if (params?.sort === 'desc') {
          filteredData.reverse();
        }

        resolve({
          message: '개발일지 목록 조회 성공',
          data: filteredData,
        });
      }, 500);
    });
  }

  // 개발일지 상세 조회 (개선됨)
  async getDevlogDetail(devlogId: number): Promise<ApiResponse<DevlogDetail>> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const devlog = mockDevlogDetails.find((d) => d.devlogId === devlogId);

        if (!devlog) {
          reject(new Error('개발일지를 찾을 수 없습니다.'));
          return;
        }

        resolve({
          message: '개발일지 조회 성공',
          data: devlog,
        });
      }, 500);
    });
  }

  // 개발일지 수정
  async updateDevlog(
    devlogId: number,
    updateData: DevlogUpdateRequest
  ): Promise<ApiResponse<null>> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const devlogIndex = mockDevlogDetails.findIndex(
          (d) => d.devlogId === devlogId
        );

        if (devlogIndex === -1) {
          reject(new Error('개발일지를 찾을 수 없습니다.'));
          return;
        }

        // 모킹 데이터 업데이트
        mockDevlogDetails[devlogIndex] = {
          ...mockDevlogDetails[devlogIndex],
          title: updateData.title,
          content: updateData.content,
          tags: updateData.tags,
          updatedAt: new Date().toISOString().split('T')[0],
        };

        // console.log('개발일지 수정:', devlogId, updateData);
        resolve({
          message: '개발일지 수정 성공',
          data: null,
        });
      }, 800);
    });
  }

  // 개발일지 삭제
  async deleteDevlog(devlogId: number): Promise<ApiResponse<null>> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const devlogIndex = mockDevlogDetails.findIndex(
          (d) => d.devlogId === devlogId
        );

        if (devlogIndex === -1) {
          reject(new Error('개발일지를 찾을 수 없습니다.'));
          return;
        }

        // 배열에서 삭제
        mockDevlogDetails.splice(devlogIndex, 1);

        // console.log('개발일지 삭제:', devlogId);
        resolve({
          message: '개발일지 삭제 성공',
          data: null,
        });
      }, 500);
    });
  }

  // 즐겨찾기 토글
  async toggleDevlogFavorite(devlogId: number): Promise<ApiResponse<null>> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const devlogIndex = mockDevlogDetails.findIndex(
          (d) => d.devlogId === devlogId
        );

        if (devlogIndex === -1) {
          reject(new Error('개발일지를 찾을 수 없습니다.'));
          return;
        }

        // 즐겨찾기 상태 토글
        mockDevlogDetails[devlogIndex].isFavorite =
          !mockDevlogDetails[devlogIndex].isFavorite;

        resolve({
          message: '즐겨찾기 상태가 변경되었습니다.',
          data: null,
        });
      }, 200);
    });
  }
}

export const logApi = new LogApi();
export default logApi;
