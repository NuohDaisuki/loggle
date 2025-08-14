//개발일지 생성 요청
export interface DevlogPostRequest {
  devlogProjectId: number;
  title: string;
  tags: string[];
  content: string;
  selectedCommitHashes: string[];
}

//개발일지 목록 조회용 아이템
export interface DevlogsGetItem {
  devlogProjectId: number;
  devlogId: number;
  title: string;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

//개발일지 목록 조회 응답
export interface DevlogsGetResponse {
  message: string;
  data: DevlogsGetItem[];
}

//개발일지 상세조회용 아이템
export interface DevlogDetailGetItem {
  devlogProjectId: number;
  devlogId: number;
  devlogProjectTitle: string;
  title: string;
  tags: string[];
  content: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

//개발일지 상세조회 요청
export interface DevlogDetailGetResponse {
  message: string;
  data: DevlogDetailGetItem;
}

//개발일지 수정 요청
export interface DevlogPutRequest {
  title: string;
  tags: string[];
  content: string;
}

//즐겨찾기 목록 조회 응답
export interface DevlogFavoriteGetResponse {
  message: string;
  data: {
    devlogId: number;
    title: string;
    tags: string[];
  };
}

//즐겨찾기 등록 요청
export interface DevlogFavoritePostRequest {
  devlogId: number;
}

//커밋목록 조회 (선택용) 아이템
export interface devlogCommitGetItem {
  commitHash: string;
  message: string;
  commitDate: string;
  repositoryName: string;
  changedFilesCount: number;
  isUsed: boolean;
}

//커밋목록 조회 (선택용)
export interface devlogCommitGetResponse {
  message: string;
  data: {
    totalCommitGroups: number;
    commits: devlogCommitGetItem[];
  };
}
