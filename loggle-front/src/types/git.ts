//깃 토큰 등록 요청
export interface GitPostRequest {
  type: 'github' | 'gitlab'; // 필수 선택, github 또는 gitlab 중 하나
  accessToken: string; // 필수 선택
  name?: string; // 선택적 문자열
}

//깃 토큰 등록 응답
export interface GitPostResponse {
  message: string;
  data: {
    gitId: number;
    type: 'github' | 'gitlab';
    accessToken: string;
    name?: string;
  };
}

//깃 토큰 수정 요청
export interface GitPatchRequest {
  type: 'github' | 'gitlab'; // 선택적 문자열, github 또는 gitlab 중 하나
  accessToken: string; // 선택적 문자열
  name?: string; // 선택적 문자열
}

//깃 토큰 전체 조회용 아이템
export interface GitGetItem {
  gitId: number;
  type: 'github' | 'gitlab';
  accessToken: string;
  name?: string;
}

//깃 토큰 전체 조회 응답
export interface GitGetResponse {
  message: string;
  data: GitGetItem[];
}
