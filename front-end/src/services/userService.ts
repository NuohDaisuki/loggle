import axiosInstance from '@/lib/axios';
import type { ApiErrorResponse } from '@/types/apiErrorResponse';
import type {
  UserGetResponse,
  UserUpdateRequest,
  UserStampResponse,
  UserStampItem,
} from '@/types/user';
import axios from 'axios';

// API Functions
export const userService = {
  // 회원 정보 조회
  getUser: () => {
    return axiosInstance
      .get<UserGetResponse>('/users')
      .then((response) => response.data)
      .catch((error) => {
        if (error.code === 'ERR_NETWORK') {
          // console.error('서버에 연결할 수 없습니다.');
          throw new Error('서버 연결 실패');
        }
        if (error.response) {
          switch (error.response.status) {
            case 401:
              window.location.href = '/login';
              break;
            default:
              // console.error('Error occurred:', error);
              window.location.href = '/error';
              break;
          }
        }
        throw error;
      });
  },

  // 회원 정보 수정 (닉네임 변경, 프로필 이미지 변경, 프로필 이미지 삭제 모두 여기서 해결)
  updateUser: (data: UserUpdateRequest) => {
    const formData = new FormData();
    if (data.nickname) formData.append('nickname', data.nickname); // 문자열도 formData 가능, 선택적으로 첨부
    if (data.profileImgFile) formData.append('file', data.profileImgFile); // 선택적으로 첨부

    return axiosInstance
      .patch('/users', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((response) => response.data)
      .catch((error) => {
        if (error.code === 'ERR_NETWORK') {
          // console.error('서버에 연결할 수 없습니다.');
          throw new Error('서버 연결 실패');
        }
        if (error.response) {
          switch (error.response.status) {
            case 401:
              window.location.href = '/login';
              break;
            default:
              // console.error('Error occurred:', error);
              window.location.href = '/error';
              break;
          }
        }
        throw error;
      });
  },

  /**
   * 회원 탈퇴
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  withdrawUser: async (
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.delete(`/users`);
      success();
    } catch (error) {
      // console.error('Error occurred:', error);
      if (axios.isAxiosError(error)) {
        fail(error.response?.data); //전체 에러 객체에서 response.data만 잘라서 넘김
      }
      throw error;
    }
  },

  /**
   * 로그아웃
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  logout: async (
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.post(`/auth/logout`);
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
   * 토큰재생성
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  refresh: async (
    success: () => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.post(`/auth/refresh`);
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
   * 고양이발 도장 조회
   * @param success - 성공 시 콜백 함수
   * @param fail - 실패 시 콜백 함수
   */
  stamp: async (
    success: (data: UserStampItem[]) => void,
    fail: (error: ApiErrorResponse) => void
  ) => {
    try {
      await axiosInstance.get<UserStampResponse>(`/stamps`).then((response) => {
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
};

export default userService;
