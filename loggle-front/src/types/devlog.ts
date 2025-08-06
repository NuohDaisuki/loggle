export interface DevlogItem {
  devlogProjectId: number;
  devlogId: number;
  title: string;
  contants: string;
  tags: string[];
  is_favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DevlogResponse {
  message: string;
  data: DevlogItem[];
}