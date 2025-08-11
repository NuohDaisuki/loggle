export interface ApiEnvelope<T> {
  message: string;
  data: T;
}

export type RetroProjectListItem = {
  repoProjectId: number;
  ownerId: number;
  title: string;
  isTeam: boolean;
  createdAt: string; // ISO
};

export type RetroProjectDetail = {
  repoProjectId: number;
  ownerId: number;
  title: string;
  isTeam: boolean;
  createdAt: string;
  description?: string;
};

export type CreateRetroProjectDto = {
  title: string;
  description?: string;
  isTeam: boolean;
};

export type InviteCreateResponse = {
  inviteUrl: string;
};
