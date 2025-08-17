import axiosInstance from '@/lib/axios';
import type { ApiEnvelope } from '@/types/retro';

// 타입 정의
export interface RetroFolder {
  retroFolderId: number;
  title: string; // folderName에서 title로 변경
  description?: string;
  template?: string;
  createdAt: string;
}

export interface RetroFolderListResponse {
  message: string;
  data: RetroFolder[];
}

export interface RetroFolderDetailResponse {
  message: string;
  data: RetroFolder;
}

const BASE = '/retro-folders';

export const retroFolderService = {
  // 폴더 목록 조회
  async list(retroProjectId: number) {
    const res = await axiosInstance.get<RetroFolderListResponse>(
      `${BASE}?retroProjectId=${retroProjectId}`
    );
    return res.data;
  },

  // 폴더 상세 조회
  async detail(folderId: number) {
    const res = await axiosInstance.get<RetroFolderDetailResponse>(`${BASE}/${folderId}`);
    return res.data.data;
  },

  // 폴더 생성
  async create(payload: { 
    retroProjectId: number; 
    title: string; 
    description?: string; 
    template: 'kpt' | 'til' | 'css' | 'none';
  }) {
    const res = await axiosInstance.post<ApiEnvelope<null>>(BASE, payload);
    return res.data;
  },

  // 폴더 수정
  async update(folderId: number, payload: { 
    title: string; 
    description?: string;
    template?: string;
  }) {
    await axiosInstance.put<ApiEnvelope<null>>(`${BASE}/${folderId}`, payload);
  },

  // 폴더 삭제
  async remove(folderId: number) {
    await axiosInstance.delete<ApiEnvelope<null>>(`${BASE}/${folderId}`);
  },
};
