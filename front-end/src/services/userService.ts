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
              window.location.href = '/landing';
              break;
            default:
              // console.error('Error occurred:', error);
              // window.location.href = '/error';
              break;
          }
        }
        throw error;
      });
  },

  // 회원 정보 수정 (닉네임 변경, 프로필 이미지 변경, 프로필 이미지 삭제 모두 여기서 해결)
  updateUser: (data: UserUpdateRequest) => {
    // 방법 1: 빈 FormData 생성 후 append
    const formData = new FormData();
    
    // 빈 문자열이 아닌 경우에만 추가
    if (data.nickname && data.nickname.trim() !== '') {
      const appendResult = formData.append('nickname', data.nickname);
      console.log('append 메서드 호출 결과:', appendResult); // undefined는 정상
      console.log('nickname 추가 완료');
    }
    if (data.profileImgFile) {
      formData.append('file', data.profileImgFile);
    }
    
    // 프로필 백엔드 구현 시 사용
    const formDataRequest = axiosInstance
      .patch('/users', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    
    // 프로필 백엔드 구현 전 : JSON 방식 사용
    const jsonData = { nickname: data.nickname };
    
    const jsonRequest = axiosInstance
      .patch('/users', jsonData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

    // FormData 방식 먼저 시도
    return formDataRequest
      .then((response) => {
        console.log('FormData 방식 성공:', response.data);
        return response.data;
      })
      .catch(() => {
        console.log('FormData 방식 실패, JSON 방식 시도...');
        return jsonRequest
          .then((response) => {
            console.log('JSON 방식 성공:', response.data);
            return response.data;
          })
          .catch((jsonError) => {
            console.log('JSON 방식도 실패, 에러 처리...');
            throw jsonError; // JSON 방식도 실패하면 에러 처리
          });
      })
      .catch((error) => {
        if (error.code === 'ERR_NETWORK') {
          console.log('네트워크 에러 발생 - 서버 연결 실패');
          // console.error('서버에 연결할 수 없습니다.');
          throw new Error('서버 연결 실패');
        }
        if (error.response) {
          console.log('HTTP 응답 에러 발생');
          switch (error.response.status) {
            case 401:
              console.log('401 에러 - 로그인 페이지로 이동');
              window.location.href = '/landing';
              break;
            default:
              // window.location.href = '/error'; // 이 줄을 주석 처리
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
      await axiosInstance.get<UserStampResponse>(`/stamp/my`).then((response) => {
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
