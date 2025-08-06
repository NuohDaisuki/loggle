export interface GitPostRequest {
  type: 'github' | 'gitlab';         // 필수 선택, github 또는 gitlab 중 하나
  accessToken: string;               // 필수 선택
  name?: string;                      // 선택적 문자열
}

export interface GitPatchRequest {
  type: 'github' | 'gitlab';         // 선택적 문자열, github 또는 gitlab 중 하나
  accessToken: string;               // 선택적 문자열
  name?: string;                      // 선택적 문자열
}