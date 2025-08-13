// src/api/devlogService.ts

import axiosInstance from '@/lib/axios';
import type { ApiErrorResponse } from '@/types/apiErrorResponse';
import type {
  DevlogPostRequest,
  DevlogsGetItem,
  DevlogsGetResponse,
  DevlogDetailGetItem,
  DevlogDetailGetResponse,
  DevlogPutRequest,
  DevlogFavoriteGetResponse,
  devlogCommitGetResponse,
} from '@/types/devlog';
import type {
  AiRequest,
  AiPreviewResponse,
  AiQuestionResponse,
} from '@/types/ai';
import axios from 'axios';

// 서비스 모듈
export const devlogService = {
  /**
   * 개발일지 첫 요약/질문 생성
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  postAiPreview: (
    aiRequest: AiRequest,
    success: (data: AiPreviewResponse) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .post<AiPreviewResponse>('/devlogs/ai-preview', aiRequest)
      .then((response) => {
        success(response.data);
      })
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
            throw new Error('서버 연결 실패');
          }

          if (error.response?.status === 401) {
            window.location.href = '/landing';
          } else {
            // window.location.href = '/error'; // 에러 페이지로 리다이렉트 방지
            console.log(`HTTP ${error.response?.status} 에러 - 에러를 상위로 전파`);
          }

          const respStatus = error.response?.status;
          const respData = error.response?.data as ApiErrorResponse | undefined;
          const merged: ApiErrorResponse = {
            message: respData?.message ?? '요청 실패',
            timestamp: respData?.timestamp ?? new Date().toISOString(),
            status: String(respStatus ?? respData?.status ?? ''),
          };
          fail(merged);
        }

        throw error;
      });
  },
  /**
   * 개발일지 추가 질문 생성
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  postAiQuestion: (
    aiRequest: AiRequest,
    success: (data: AiQuestionResponse) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .post<AiQuestionResponse>('/devlogs/questions', aiRequest)
      .then((response) => {
        success(response.data);
      })
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
            throw new Error('서버 연결 실패');
          }

          if (error.response?.status === 401) {
            window.location.href = '/landing';
          } else {
            // window.location.href = '/error'; // 에러 페이지로 리다이렉트 방지
            console.log(`HTTP ${error.response?.status} 에러 - 에러를 상위로 전파`);
          }

          const respStatus = error.response?.status;
          const respData = error.response?.data as ApiErrorResponse | undefined;
          const merged: ApiErrorResponse = {
            message: respData?.message ?? '요청 실패',
            timestamp: respData?.timestamp ?? new Date().toISOString(),
            status: String(respStatus ?? respData?.status ?? ''),
          };
          fail(merged);
        }

        throw error;
      });
  },
  /**
   * 개발일지 최종 등록
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  postDevlog: (
    request: DevlogPostRequest,
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .post('/devlogs', request)
      .then(success)
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
   * 개발일지 목록 조회
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  getDevlogs: (
    success: (data: DevlogsGetItem[]) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .get<DevlogsGetResponse>('/devlogs')
      .then((response) => {
        success(response.data.data);
      })
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
   * 프로젝트별 개발일지 목록 조회
   * @param projectId - 프로젝트 ID
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  getProjectDevlogs: (
    projectId: number,
    success: (data: DevlogsGetItem[]) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .get<DevlogsGetResponse>(`/devlogs?projectId=${projectId}`)
      .then((response) => {
        success(response.data.data);
      })
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
   * 개발일지 상세 조회
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  getDevlogDetail: (
    devlogId: number,
    success: (data: DevlogDetailGetItem) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .get<DevlogDetailGetResponse>(`/devlogs/${devlogId}`)
      .then((response) => {
        success(response.data.data);
      })
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
   * 개발일지 수정
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  putDevlog: (
    data: DevlogPutRequest,
    devlogId: number,
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .put(`/devlogs/${devlogId}`, data)
      .then(success)
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
   * 개발일지 삭제
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  deleteDevlog: (
    devlogId: number,
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .delete(`/devlogs/${devlogId}`)
      .then(success)
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
   * 즐겨찾기 목록 조회
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  getFavorite: (
    success: (data: DevlogFavoriteGetResponse) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .get<DevlogFavoriteGetResponse>(`/favorites`)
      .then((response) => {
        success(response.data);
      })
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
   * 즐겨찾기 추가
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  postFavorite: (
    devlogId: number,
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .post(`/favorites/${devlogId}`)
      .then(success)
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
   * 즐겨찾기 제거
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  deleteFavorite: (
    devlogId: number,
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .delete(`/favorites/${devlogId}`)
      .then(success)
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
   * 커밋목록 조회 (선택용)
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  getCommitList: (
    devlogProjectId: number,
    success: (data: devlogCommitGetResponse) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .get<devlogCommitGetResponse>(`/devlogs/commits/selection?devlogProjectId=${devlogProjectId}`)
      .then((response) => {
        success(response.data);
      })
      .catch((error) => {
        // console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            // console.error('서버에 연결할 수 없습니다.');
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
};

export default devlogService;
