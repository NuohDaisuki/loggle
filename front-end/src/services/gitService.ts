import axiosInstance from '@/lib/axios';
import type { ApiErrorResponse } from '@/types/apiErrorResponse';
import type {
  GitPostRequest,
  GitPatchRequest,
  GitGetResponse,
  GitGetItem,
} from '@/types/git';
import axios from 'axios';

// API Functions
export const gitService = {
  /**
   * 깃 토큰 등록
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  postGit: async (
    gitInfo: GitPostRequest, //GitPostRequest타입의 gitInfo 데이터 선언
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.post(`/git`, gitInfo);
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
   * 깃 토큰 정보 수정
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  patchGit: async (
    gitId: number,
    gitInfo: GitPatchRequest, //GitPostRequest타입의 gitInfo 데이터 선언
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.patch(`/git/${gitId}`, gitInfo);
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
   * 깃 토큰 전체 조회
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  getGit: async (
    success: (data: GitGetItem[]) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.get<GitGetResponse>(`/git`).then((response) => {
        success(response.data.data);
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
   * 깃 토큰 삭제
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  deleteGit: async (
    gitId: number,
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.delete(`/git/${gitId}`);
      success();
    } catch (error) {
      // console.error('Error occurred:', error);
      if (axios.isAxiosError(error)) {
        fail(error.response?.data);
      }
      throw error;
    }
  },
};

export default gitService;
