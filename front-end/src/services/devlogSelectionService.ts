import axiosInstance from '@/lib/axios';
import type { ApiEnvelope } from '@/types/retro';
import type { ProjectItem, ProjectGetResponse } from '@/types/project';
import type { DevlogsGetItem, DevlogsGetResponse } from '@/types/devlog';

// 타입 정의
export interface DevlogProject {
  projectId: number;
  title: string;
  description?: string;
}

export interface DevlogItem {
  id: number;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}

export interface DevlogProjectsResponse {
  message: string;
  data: DevlogProject[];
}

export interface DevlogListResponse {
  message: string;
  data: DevlogItem[];
}

const BASE = '/devlogs';

export const devlogSelectionService = {
  // 개발일지 프로젝트 목록 조회
  async getProjects() {
    const res = await axiosInstance.get<ProjectGetResponse>('/devlog-projects');
    return res.data;
  },

  // 특정 프로젝트의 개발일지 목록 조회
  async getDevlogsByProject(projectId: number) {
    const res = await axiosInstance.get<DevlogsGetResponse>(`${BASE}?projectId=${projectId}`);
    return res.data;
  },

  // 개발일지 상세 조회
  async getDetail(devlogId: number) {
    const res = await axiosInstance.get<ApiEnvelope<DevlogItem>>(`${BASE}/${devlogId}`);
    return res.data.data;
  },
};
