import axiosInstance from '@/lib/axios';
import type { ApiEnvelope } from '@/types/retro';
import type { AIRetroContent, RetroTemplate, Devlog } from '@/types/retro';

// 타입 정의
export interface RetroItem {
  retroId: number;
  title: string;
  authorId: number;
  createdAt: string;
}

// 백엔드 RetroDetailResponseDto에 맞춘 상세 조회 응답 타입
export interface RetroDetailResponse {
  retroId: number;
  retroProjectId: number;
  retroFolderId?: number;
  isTeam: boolean;
  title: string;
  description?: string;
  template?: string;
  content?: any;
  createdAt: string;
  updatedAt: string;
}

export interface RetroListResponse {
  message: string;
  data: RetroItem[];
}

const BASE = '/retros';

export const retroService = {
  // 회고 목록 조회
  async list(retroProjectId: number, retroFolderId?: number) {
    const params = new URLSearchParams({
      retroProjectId: retroProjectId.toString(),
    });

    if (retroFolderId) {
      params.append('retroFolderId', retroFolderId.toString());
    }

    const res = await axiosInstance.get<RetroListResponse>(`${BASE}?${params.toString()}`);
    return res.data;
  },

  // 회고 상세 조회
  async detail(retroId: number) {
    const res = await axiosInstance.get<ApiEnvelope<RetroDetailResponse>>(`${BASE}/${retroId}`);
    return res.data.data;
  },

  // 회고 생성 (개인 프로젝트)
  async create(payload: { 
    retroProjectId: number; 
    title: string; 
    description: string;
    template: RetroTemplate;
    content: AIRetroContent;
  }) {
    const res = await axiosInstance.post<ApiEnvelope<null>>(BASE, payload);
    return res.data;
  },

  // 회고 수정 (개인 프로젝트)
  async update(retroId: number, payload: { 
    title: string; 
    description: string; 
    content: AIRetroContent;
  }) {
    const res = await axiosInstance.patch<ApiEnvelope<{ retroId: number }>>(`${BASE}/${retroId}`, payload);
    return res.data;
  },

  // 회고 삭제
  async remove(retroId: number) {
    await axiosInstance.delete<ApiEnvelope<null>>(`${BASE}/${retroId}`);
  },

  // 회고 템플릿 조회 (팀 폴더용)
  async getTemplates(retroProjectId: number, retroFolderId: number) {
    const params = new URLSearchParams({
      retroProjectId: retroProjectId.toString(),
      retroFolderId: retroFolderId.toString(),
    });
    const res = await axiosInstance.get<ApiEnvelope<{ template: string }>>(`${BASE}/templates?${params.toString()}`);
    return res.data.data;
  },

  // AI 회고 초안 생성 (개인 프로젝트용)
  async generateDraft(payload: {
    retroProjectId: number;
    template: RetroTemplate;
    devlogIds: number[];
  }) {
    const res = await axiosInstance.post<ApiEnvelope<{
      template: string;
      content: AIRetroContent;
    }>>(`${BASE}/drafts`, payload);
    return res.data.data;
  },

  // 개발일지 목록 조회 (팀 프로젝트용)
  async fetchDevlogs(retroProjectId: number) {
    const res = await axiosInstance.get<ApiEnvelope<Devlog[]>>(`${BASE}/devlogs?retroProjectId=${retroProjectId}`);
    return res.data.data;
  },

  // AI 회고 초안 생성 (팀 프로젝트용)
  async generateAIRetro(payload: {
    retroProjectId: number;
    retroFolderId: number;
    devlogIds: number[];
  }) {
    const res = await axiosInstance.post<ApiEnvelope<{
      template: string;
      content: AIRetroContent;
    }>>(`${BASE}/drafts`, payload);
    return res.data.data;
  },

  // 팀 회고 저장
  async saveRetro(payload: {
    retroProjectId: number;
    retroFolderId: number;
    content: AIRetroContent;
  }) {
    const res = await axiosInstance.post<ApiEnvelope<{ retroId: number }>>(`${BASE}`, payload);
    return res.data.data;
  },

  // 개발일지 프로젝트 목록 조회
  async getDevlogProjects() {
    const res = await axiosInstance.get<ApiEnvelope<Array<{
      projectId: number;
      title: string;
      description?: string;
    }>>>('/devlog-projects');
    return res.data;
  },

  // 특정 프로젝트의 개발일지 목록 조회
  async fetchDevlogsByProject(projectId: number) {
    const res = await axiosInstance.get<ApiEnvelope<Devlog[]>>(`/devlogs?projectId=${projectId}`);
    return res.data.data;
  },
};
