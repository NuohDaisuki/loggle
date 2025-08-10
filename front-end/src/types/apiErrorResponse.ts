//일관적인 에러 응답 구조
export interface ApiErrorResponse {
  message: string;
  timestamp: string; //에러가 서버에서 발생한 정확한 시간. 주로 디버깅, 로깅, 모니터링 목적으로 사용되는 메타 정보.
  status: string;
}
