import axios from 'axios';
import { API_BASE_URL } from '@/env';

/**
 * Axios 인스턴스 생성
 * - baseURL: API의 기본 URL을 설정합니다.
 * - timeout: 요청 제한 시간 (30초).
 * - withCredentials: 쿠키 기반 인증을 위해 반드시 true
 */
export const axiosInstance = axios.create({
<<<<<<< Updated upstream
  // 환경변수에서 API URL을 가져옵니다. 없으면 '/api/v1'를 기본값으로 사용합니다.
=======
>>>>>>> Stashed changes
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
 * 응답 인터셉터
 * 상태 코드에 따라 처리 로직 실행
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    switch (status) {
      case 401:
        // 인증 실패 시 로그인 페이지로 이동
        window.location.href = '/login';
        break;

      case 403:
        console.error('접근 권한이 없습니다.');
        break;

      case 404:
        console.error('요청한 리소스를 찾을 수 없습니다.');
        break;

      case 500:
        console.error('서버 에러가 발생했습니다.');
        break;

      default:
        console.error('알 수 없는 에러가 발생했습니다.', error);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
