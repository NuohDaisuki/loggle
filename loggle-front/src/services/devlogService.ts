// src/api/devlogService.ts

import axiosInstance from '@/lib/axios';
import type { ApiErrorResponse } from '@/types/apiErrorResponse';
import type { DevlogItem, DevlogResponse } from '@/types/devlog';
import axios from 'axios';

// 서비스 모듈
export const devlogService = {
  /**
   * 개발일지 목록 조회
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  getDevlogs: (
    success: (data: DevlogItem[]) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    axiosInstance
      .get<DevlogResponse>('/devlogs')
      .then((response) => {
        success(response.data.data);
      })
      .catch((error) => {
        console.error('Error occurred:', error);
        if (axios.isAxiosError(error)) {
          if (error.code === 'ERR_NETWORK') {
            console.error('서버에 연결할 수 없습니다.');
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

export default devlogService;
