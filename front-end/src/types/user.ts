//회원 정보 조회 응답
export interface UserGetResponse {
  message: string;
  data: {
    email: string;
    nickname: string;
    profile: string | null;
  };
}

//회원 정보 수정 요청
export interface UserUpdateRequest {
  nickname?: string;
  profileImgFile?: File;
}

//고양이발 도장 조회용 아이템
export interface UserStampItem {
  devlogId: number;
  createdAt: string;
}

//고양이발 도장 조회 응답 (요청은 쿼리파라미터로)
export interface UserStampResponse {
  message: string;
  data: UserStampItem[];
}
