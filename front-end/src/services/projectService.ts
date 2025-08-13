// src/api/projectService.ts
import axiosInstance from '@/lib/axios';
import type { ApiErrorResponse } from '@/types/apiErrorResponse';
import type {
  ProjectItem,
  ProjectGetResponse,
  ProjectPostPutRequest,
  ProjectDetailItem,
  ProjectDetailGetResponse,
  ProjectMarkdownRequest,
  ProjectMarkdownResponse,
} from '@/types/project';
import axios from 'axios';

export const projectService = {
  /**
   * 프로젝트 생성
   * @param success - 성공 시 콜백 (ProjectItem[] 반환)
   * @param fail - 실패 시 콜백 (ApiErrorResponse 반환)
   */
  postProjects: async (
    data: ProjectPostPutRequest,
    success: (message: string) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.post(`/devlog-projects`, data).then((response) => {
        success(response.data.message);
      });
    } catch (error) {
      // console.error('Error occurred:', error);
      if (axios.isAxiosError(error)) {
        fail(error.response?.data);
      }
      throw error;
    }
  },

  /**
   * 프로젝트 수정
   * @param success - 성공 시 콜백 (ProjectItem[] 반환)
   * @param fail - 실패 시 콜백 (ApiErrorResponse 반환)
   */
  putProjects: async (
    projectId: number,
    data: ProjectPostPutRequest,
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.put(`/devlog-projects/${projectId}`, data);
      success();
    } catch (error) {
      // console.error('Error occurred:', error);
      if (axios.isAxiosError(error)) {
        fail(error.response?.data);
      }
      throw error;
    }
  },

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
        if (response.data && response.data.data && response.data.data.length > 0) {
          success(response.data.data);
        } else {
          console.warn('API 응답에 data 필드가 없습니다:', response.data.data);
          success([]);
        }
      })
      .catch((error) => {
        // console.error('프로젝트 목록 조회 실패:', error);

        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버 연결 실패');
            throw new Error('서버 연결 실패');
          }

          if (error.response?.status === 401) {
            window.location.href = '/landing';
          } else {
            // window.location.href = '/error'; // 에러 페이지로 리다이렉트 방지
            console.log(`HTTP ${error.response?.status} 에러 - 에러를 상위로 전파`);
          }

          fail(error.response?.data);
        }

        throw error;
      });
  },

  /**
   * 프로젝트 상세 조회
   * @param success - 성공 시 콜백 (ProjectDetailItem[] 반환)
   * @param fail - 실패 시 콜백 (ApiErrorResponse 반환)
   */
  getProjectDetail: (
    projectId: number,
    success: (data: ProjectDetailItem) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .get<ProjectDetailGetResponse>(`/devlog-projects/${projectId}`)
      .then((response) => {
        success(response.data.data);
      })
      .catch((error) => {
        // console.error('프로젝트 목록 조회 실패:', error);

        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버 연결 실패');
            throw new Error('서버 연결 실패');
          }

          if (error.response?.status === 401) {
            window.location.href = '/landing';
          } else {
            // window.location.href = '/error'; // 에러 페이지로 리다이렉트 방지
            console.log(`HTTP ${error.response?.status} 에러 - 에러를 상위로 전파`);
          }

          fail(error.response?.data);
        }

        throw error;
      });
  },

  /**
   * 프로젝트 삭제
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  deleteProject: async (
    projectId: number,
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.delete(`/devlog-projects/${projectId}`);
      success();
    } catch (error) {
      // console.error('Error occurred:', error);
      if (axios.isAxiosError(error)) {
        fail(error.response?.data);
      }
      throw error;
    }
  },

  /**
   * 블로그용 마크다운 생성
   * @param success - 성공 시 콜백 (ProjectMarkdownResponse 반환)
   * @param fail - 실패 시 콜백 (ApiErrorResponse 반환)
   */
  postMarkdown: async (
    data: ProjectMarkdownRequest,
    success: (data: ProjectMarkdownResponse) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance
        .post<ProjectMarkdownResponse>(`/markdown`, data)
        .then((response) => {
          success(response.data);
        });
    } catch (error) {
      // console.error('Error occurred:', error);
      if (axios.isAxiosError(error)) {
        fail(error.response?.data);
      }
      throw error;
    }
  },
};
