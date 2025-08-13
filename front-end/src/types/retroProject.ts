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
};

export type CreateRetroProjectDto = {
  title: string;
  description?: string;
  isTeam: boolean;
};

export type InviteCreateResponse = {
  inviteUrl: string;
};
