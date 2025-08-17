// API 응답 공통 타입
export interface ApiEnvelope<T = any> {
  message: string;
  data: T;
}

// types/retro.ts
export type RetroTemplate = 'kpt' | 'til' | 'css' | 'NONE';

// 컨텐츠 타입들
export interface KPTContent {
  keep: string;
  problem: string;
  try: string;
}

export interface TILContent {
  today: string;
  insight: string;
  learned: string;
}

export interface CSSContent {
  continue: string;
  stop: string;
  start: string;
}

export interface NONETextContent {
  text: string;
}

export interface NONEQAContent {
  Q1: string;
  A1: string;
  Q2: string;
  A2: string;
  Q3: string;
  A3: string;
}

export type AIRetroContent =
  | KPTContent
  | TILContent
  | CSSContent
  | NONETextContent
  | NONEQAContent;

// API 요청 타입들
export interface GenerateAIRetroRequest {
  retroProjectId: number;
  template?: RetroTemplate; // 개인 프로젝트에서만 필요
  retroFolderId?: number; // 팀 프로젝트에서만 필요
  devlogIds: number[];
}

export interface SaveRetroRequest {
  retroProjectId: number;
  title?: string; // 개인 프로젝트에서만 필요
  description?: string; // 개인 프로젝트에서만 필요
  template?: RetroTemplate; // 개인 프로젝트에서만 필요
  retroFolderId?: number; // 팀 프로젝트에서만 필요
  content: AIRetroContent;
}

// API 응답 타입들
export interface DevlogsResponse {
  message: string;
  data: Devlog[];
}

export interface AIRetroResponse {
  message: string;
  data: {
    template: RetroTemplate;
    content: AIRetroContent;
  };
}

export interface CreateRetroResponse {
  message: string;
  data?: {
    retroId: number;
  };
}

export interface Devlog {
  id: number;
  title: string;
  tags: string[];
  createdAt?: string;
}

export interface RetroTemplateOption {
  value: RetroTemplate;
  label: string;
  description: string;
}

export interface ToastState {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

export interface ConfirmModalState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

export interface RetroFolder {
  retroFolderId: number;
  title: string;
  description?: string;
  template?: string;
  createdAt: string;
}

export interface RetroFoldersResponse {
  message: string;
  data: RetroFolder[];
}

export interface DevlogForSelection {
  id: number;
  title: string;
  tags: string[];
  createdAt?: string;
}

// @/types/retro.ts에 추가
export interface DevlogProject {
  projectId: number;
  title: string;
  description?: string;
}