export interface ApiEnvelope<T> {
  message: string;
  data: T;
}

export type RetroProjectListItem = {
  retroProjectId: number;
  ownerId: number;
  title: string;
  isTeam: boolean;
  createdAt: string; // ISO
};

export type RetroProjectDetail = {
  retroProjectId: number;
  ownerId: number;
  title: string;
  isTeam: boolean;
  createdAt: string;
  description?: string;
  devlogProjectId?: number;
};

export type CreateRetroProjectDto = {
  title: string;
  description?: string;
  isTeam: boolean;
  devlogProjectId?: number; // 개인 회고 프로젝트 생성 시 필요
};

export type InviteCreateResponse = {
  inviteUrl: string;
};

export interface ProjectPermissions {
  isOwner: boolean;
  canRead: boolean;
  canManageProject: boolean;
  canManageFolders: boolean;
  canManageRetros: boolean;
}

export interface ProjectPermissions {
  isOwner: boolean;
  canRead: boolean;
  canManageProject: boolean;
  canManageFolders: boolean;
  canManageRetros: boolean;
}