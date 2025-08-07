import axios from 'axios';
import { API_BASE_URL } from '@/env';

/**
 * Axios 인스턴스 생성
 * - baseURL: API의 기본 URL을 설정합니다.
 * - timeout: 요청 제한 시간 (30초).
 * - withCredentials: 쿠키 기반 인증을 위해 반드시 true
 */
export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
});

/**
 * 요청 인터셉터
 * HttpOnly 쿠키에 JWT가 자동 포함됨
 */
axiosInstance.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

/**
 * accessToken 재발급 요청
 */
const refreshAccessToken = async () => {
  try {
    await axiosInstance.post('/auth/refresh');
    return true;
  } catch (err) {
    return false;
  }
};

/**
 * 응답 인터셉터
 * 상태 코드에 따라 처리 로직 실행
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const originalRequest = error.config;

    // accessToken 만료: 재발급 시도
    if (
      status === 401 &&
      message === 'ACCESS_TOKEN_EXPIRED' &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      const success = await refreshAccessToken();

      if (success) {
        return axiosInstance(originalRequest);
      } else {
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    // 기타 인증 실패 시 로그인 페이지로 이동
    if (status === 401) {
      window.location.href = '/login';
    }

    // 기타 에러
    switch (status) {
      case 403:
        // console.error('접근 권한이 없습니다.');
        break;

      case 404:
        // console.error('요청한 리소스를 찾을 수 없습니다.');
        break;

      case 500:
        // console.error('서버 에러가 발생했습니다.');
        break;

      default:
      // console.error('알 수 없는 에러가 발생했습니다.', error);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
