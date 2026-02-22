import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { MOCK_USERS } from '@/shared/api/mock/auth.mock';
import { mockUserInventory } from '@/shared/api/mock/users.mock';

const USE_MOCK = false; // Connected to real backend

export const profileApi = {
  async getMyProfile() {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        ...MOCK_USERS.player.user,
        email: 'player1@example.com',
        createdAt: '2024-03-12T10:00:00Z',
        inventory: mockUserInventory,
      };
    }
    const response = await apiClient.get(`${ENDPOINTS.PROFILE}/me`);
    return response.data;
  },

  async getUserProfile(userId: string) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        id: userId,
        username: 'OtherPlayer',
        level: 25,
        netWorth: 123456,
        createdAt: '2024-05-20T10:00:00Z',
        inventory: mockUserInventory.slice(0, 2),
      };
    }
    const response = await apiClient.get(`${ENDPOINTS.PROFILE}/${userId}`);
    return response.data;
  },
};


