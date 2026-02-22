import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { mockUsers, mockUserDetail } from '@/shared/api/mock/users.mock';

const USE_MOCK = false; // Connected to real backend

export const usersApi = {
  async getUsers(params?: any) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        items: mockUsers,
        pagination: {
          offset: 0,
          limit: 20,
          total: mockUsers.length,
        },
      };
    }
    const { metrics = 'level', offset = 0, limit = 10 } = params || {};
    const response = await apiClient.get(ENDPOINTS.ADMIN.USERS, {
      params: { metrics, offset, limit },
    });
    return response.data;
  },

  async getUserById(userId: string) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return mockUserDetail(userId);
    }
    const response = await apiClient.get(`${ENDPOINTS.ADMIN.USERS}/${userId}`);
    return response.data;
  },

  async banUser(userId: string, data: any) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 400));
      return {
        message: 'Cấm người chơi thành công',
        ban: {
          banId: 'ban_' + Date.now(),
          userId,
          ...data,
        },
      };
    }
    const response = await apiClient.post(`${ENDPOINTS.ADMIN.USERS}/${userId}/ban`, data);
    return response.data;
  },

  async unbanUser(userId: string, banId: string) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 400));
      return {
        message: 'Hủy cấm người chơi thành công',
      };
    }
    const response = await apiClient.delete(`${ENDPOINTS.ADMIN.USERS}/${userId}/ban/${banId}`);
    return response.data;
  },
};


