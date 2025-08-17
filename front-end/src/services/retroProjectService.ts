import axiosInstance from '@/lib/axios';
import type {
  ApiEnvelope,
  RetroProjectListItem,
  RetroProjectDetail,
  CreateRetroProjectDto,
  InviteCreateResponse,
} from '@/types/retroProject';

// 권한 정보 타입 추가
export interface ProjectPermissions {
  isOwner: boolean;
  canRead: boolean;
  canManageProject: boolean;
  canManageFolders: boolean;
  canManageRetros: boolean;
}

const BASE = '/retro-projects';

export const retroProjectService = {
  // 목록
  async list() {
    const res =
      await axiosInstance.get<ApiEnvelope<RetroProjectListItem[]>>(BASE);
    return res.data.data;
  },

  // 생성 (백엔드 명세는 data=null 이지만, 프론트 UX를 위해 mock에선 id를 리턴하도록 권장)
  async create(payload: CreateRetroProjectDto) {
    const res = await axiosInstance.post<
      ApiEnvelope<{ retroProjectId: number } | null>
    >(BASE, payload);
    return res.data.data; // { retroProjectId } | null
  },

  // 상세
  async detail(id: number) {
    const res = await axiosInstance.get<ApiEnvelope<RetroProjectDetail>>(
      `${BASE}/${id}`
    );
    return res.data.data;
  },

  // 수정
  async update(
    id: number,
    body: Partial<Pick<RetroProjectDetail, 'title' | 'description'>>
  ) {
    await axiosInstance.put<ApiEnvelope<null>>(`${BASE}/${id}`, body);
  },

  // 수정 (개인 프로젝트용 - devlogProjectId 포함)
  async updatePersonal(
    id: number,
    body: { title: string; devlogProjectId: number }
  ) {
    await axiosInstance.put<ApiEnvelope<null>>(`${BASE}/${id}`, body);
  },

  // 삭제
  async remove(id: number) {
    await axiosInstance.delete<ApiEnvelope<null>>(`${BASE}/${id}`);
  },

  // 권한 조회 (프로젝트 타입 구별용)
  async permissions(id: number) {
    const res = await axiosInstance.get<ApiEnvelope<ProjectPermissions>>(
      `${BASE}/${id}/permissions`
    );
    return res.data.data;
  },

  // 초대 링크 생성 (관리자)
  async createInviteLink(id: number) {
    const res = await axiosInstance.post<ApiEnvelope<InviteCreateResponse>>(
      `${BASE}/${id}/invite`,
      {}
    );
    return res.data.data;
  },

  // 초대 토큰으로 참여
  async joinByInvite(inviteToken: string) {
    const res = await axiosInstance.post<
      ApiEnvelope<{ retroProjectId: number }>
    >(`${BASE}/invite`, { inviteToken });
    return res.data.data;
  },

  // 팀원 목록 조회
  async getMembers(projectId: number) {
    const res = await axiosInstance.get<ApiEnvelope<Array<{
      user_id: number;
      nickname: string;
      isAdmin: boolean;
    }>>>(`/retro-members?retroProjectId=${projectId}`);
    return res.data;
  },

  // 초대 링크 생성
  async generateInvite(projectId: number) {
    const res = await axiosInstance.post<ApiEnvelope<{ inviteUrl: string }>>(
      `${BASE}/${projectId}/invite`
    );
    return res.data;
  },

  // 팀원 삭제
  async deleteMember(memberId: number, projectId: number) {
    await axiosInstance.delete<ApiEnvelope<null>>(
      `/retro-members/${memberId}?retroProjectId=${projectId}`
    );
  },

  // 관리자 변경
  async changeAdmin(memberId: number, projectId: number) {
    await axiosInstance.patch<ApiEnvelope<null>>(
      `/retro-members/${memberId}?retroProjectId=${projectId}`
    );
  },
};
