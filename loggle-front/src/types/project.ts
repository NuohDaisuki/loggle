// src/types/project.ts

export interface ProjectItem {
  projectId: number;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectGetResponse {
  message: string;
  data: ProjectItem[];
}

export interface RepositoryItem{
    url: string;
    type: 'github' | 'gitlab';  
}

export interface ProjectPostPutResponse {
  name: string;
  description: string;
  repositories: RepositoryItem[];
}

export interface ProjectDetailItem{
    devlogProjectId: string;
    name: string;
    description: string;
    lastDevlogAt: string; //string? Date? datetime?
    lastCommitAt: string; //string? Date? datetime?
    repositories: RepositoryItem[];
    isWrittenToday: boolean;
}

export interface ProjectDetailGetResponse {
  message: string;
  data: ProjectDetailItem;
}