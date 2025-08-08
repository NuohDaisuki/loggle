// 회고 관련 타입 정의
export type RetroTemplate = 'KPT' | 'TIL' | 'CSS' | 'NONE';

export interface Devlog {
  id: number;
  title: string;
  tags: string[];
}

export interface AIRetroContent {
  // KPT 템플릿용
  keep?: string;
  problem?: string;
  try?: string;

  // Q&A 템플릿용 (TIL, CSS, NONE)
  Q1?: string;
  A1?: string;
  Q2?: string;
  A2?: string;
  Q3?: string;
  A3?: string;
}

export interface CreateRetroRequest {
  retroProjectId: number;
  retroFolderId?: number | null;
  title: string;
  description: string;
  template: RetroTemplate;
  aiRetro: AIRetroContent;
}

export interface GenerateAIRetroRequest {
  template: RetroTemplate;
  devlogIds: number[];
}

export interface APIResponse<T = any> {
  message: string;
  data?: T;
  error?: string;
}

export interface DevlogsResponse {
  message: string;
  data: Devlog[];
}

export interface AIRetroResponse {
  message: string;
  data: {
    aiRetro: AIRetroContent;
  };
}

export interface CreateRetroResponse {
  message: string;
  data?: {
    retroId: number;
  };
}

export interface ToastState {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export interface ConfirmModalState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

export interface RetroTemplateOption {
  value: RetroTemplate;
  label: string;
  description: string;
}
