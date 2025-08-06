// src/api/projectService.ts
import axiosInstance from '@/lib/axios';
import type { ApiErrorResponse } from '@/types/apiErrorResponse';
import type { ProjectGetResponse, ProjectItem } from '@/types/project';
import axios from 'axios';

export const projectService = {
  /**
   * 프로젝트 목록 조회
   * @param success - 성공 시 콜백 (ProjectItem[] 반환)
   * @param fail - 실패 시 콜백 (ApiErrorResponse 반환)
   */
  getProjects: (
    success: (data: ProjectItem[]) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .get<ProjectGetResponse>('/devlog-projects')
      .then((response) => {
        success(response.data.data);
      })
      .catch((error) => {
        console.error('프로젝트 목록 조회 실패:', error);

        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            console.error('서버 연결 실패');
            throw new Error('서버 연결 실패');
          }

          if (error.response?.status === 401) {
            window.location.href = '/login';
          } else {
            window.location.href = '/error';
          }

          fail(error.response?.data);
        }

        throw error;
      });
  },
};

export default projectService;
