import axios from 'axios';
import { API_BASE_URL } from '@/env';
import useUserStore from '@/store/useUserStore';
import { toast } from 'react-toastify';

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

// 1) 인터셉터 없는 리프레시 전용 클라이언트
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  });

/**
 * 요청 인터셉터
 * HttpOnly 쿠키에 JWT가 자동 포함됨
 */
axiosInstance.interceptors.request.use(
  (config) => {
    console.log('=== Axios 요청 인터셉터 ===');
    console.log('요청 URL:', config.url);
    console.log('요청 메서드:', config.method);
    console.log('요청 데이터:', config.data);
    return config;
  },
  (error) => {
    console.log('요청 인터셉터 에러:', error);
    return Promise.reject(error);
  }
);

/**
 * accessToken 재발급 요청
 */
const refreshAccessToken = async () => {
  try {
    await refreshClient.post('/auth/reissue');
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
  (response) => {
    console.log('=== Axios 응답 인터셉터 (성공) ===');
    console.log('응답 URL:', response.config.url);
    console.log('응답 상태:', response.status);
    console.log('응답 데이터:', response.data);
    return response;
  },
  async (error) => {
    console.log('=== Axios 응답 인터셉터 (에러) ===');
    console.log('에러 URL:', error.config.url);
    console.log('에러 객체:', error);
    console.log('에러 상태:', error.response?.status);
    console.log('에러 메시지:', error.response?.data);
    
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const originalRequest = error.config;
    const setUserInfo = useUserStore((state) => state.setUserInfo);

    // accessToken 만료: 재발급 시도  => 백이랑 얘기해서 코드 수정해야함
    if (
      status === 500 &&
      message === '토큰이 만료되었습니다.' &&
      !originalRequest._retry
    ) {
      console.log('AccessToken 만료 - 재발급 시도');
      originalRequest._retry = true;

      const success = await refreshAccessToken();

      if (success) {
        console.log('Token 재발급 성공 - 원래 요청 재시도');
        return axiosInstance(originalRequest);
      } else {
        // 재발급 실패 시 로그인 정보 초기화 후 랜딩 페이지로 이동
        setUserInfo(null);
        console.log('Token 재발급 실패 - 랜딩 페이지로 이동');
        toast.error('로그인 정보가 만료되었습니다. 다시 로그인해주세요.');
        window.location.href = '/landing';
        return Promise.reject(error);
      }
    }

    // 기타 인증 실패 시 로그인 페이지로 이동
    if (status === 401) {
      console.log('401 에러 - 랜딩 페이지로 이동');
      window.location.href = '/landing';
    }

    // 기타 에러
    switch (status) {
      case 403:
        console.log('403 에러 - 접근 권한 없음');
        // console.error('접근 권한이 없습니다.');
        break;

      case 404:
        console.log('404 에러 - 리소스를 찾을 수 없음');
        // console.error('요청한 리소스를 찾을 수 없습니다.');
        break;

      case 500:
        console.log('500 에러 - 서버 에러');
        // console.error('서버 에러가 발생했습니다.');
        break;

      default:
        console.log(`HTTP ${status} 에러 - 알 수 없는 에러`);
      // console.error('알 수 없는 에러가 발생했습니다.', error);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
