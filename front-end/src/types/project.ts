// src/types/project.ts

//프로젝트 목록 조회용 아이템
export interface ProjectItem {
  devlogProjectId: number;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

//프로젝트 목록 조회 응답
export interface ProjectGetResponse {
  message: string;
  data: ProjectItem[];
}

//프로젝트 생성/수정/상세조회용 아이템
export interface RepositoryItem {
  url: string;
  type: 'GITHUB' | 'GITLAB';
}

//프로젝트 생성/수정 요청
export interface ProjectPostPutRequest {
  title: string;
  description: string;
  repositories: RepositoryItem[];
}

//프로젝트 상세 조회용 아이템
export interface ProjectDetailItem {
  devlogProjectId: number;
  title: string;
  description: string;
  lastDevlogAt: string; //string? Date? datetime?
  lastCommitAt: string; //string? Date? datetime?
  repositories: RepositoryItem[];
  isWrittenToday: boolean;
}

//프로젝트 상세 조회 응답
export interface ProjectDetailGetResponse {
  message: string;
  data: ProjectDetailItem;
}

//블로그용 마크다운 생성 요청
export interface ProjectMarkdownRequest {
  devlogIds: number[];
}

//블로그용 마크다운 생성 응답
export interface ProjectMarkdownResponse {
  message: string;
  data: {
    blogMarkdown: string;
  };
}
