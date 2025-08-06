// Response Types
export interface UserLoginResponse {
  email: string;
  nickname: string;
  profile: string;
}

// User Update Request Types
export interface UserUpdateRequest {
  email: string;
  nickname: string;
  profileImgFile: File;
}