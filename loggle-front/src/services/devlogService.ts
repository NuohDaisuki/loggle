// src/services/devlogService.ts
const API_BASE_URL = '/api/v1';

export const devlogService = {
  async getDevlog(devlogId: number) {
    const response = await fetch(`${API_BASE_URL}/devlogs/${devlogId}`);
    if (!response.ok) {
      throw new Error('개발일지 조회 실패');
    }
    return response.json();
  },

  async updateDevlog(devlogId: number, data: any) {
    const response = await fetch(`${API_BASE_URL}/devlogs/${devlogId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('개발일지 수정 실패');
    }
    return response.json();
  },

  async deleteDevlog(devlogId: number) {
    const response = await fetch(`${API_BASE_URL}/devlogs/${devlogId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('개발일지 삭제 실패');
    }
    return response.json();
  },

  async toggleFavorite(devlogId: number) {
    const response = await fetch(
      `${API_BASE_URL}/devlogs/${devlogId}/favorite`,
      {
        method: 'POST',
      }
    );
    if (!response.ok) {
      throw new Error('즐겨찾기 변경 실패');
    }
    return response.json();
  },
};
