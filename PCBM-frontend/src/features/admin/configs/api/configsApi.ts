import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';

const USE_MOCK = false; // Connected to real backend

export const configsApi = {
  async getConfigs() {
    const response = await apiClient.get(ENDPOINTS.ADMIN.CONFIGS);
    return response.data;
  },

  async updateConfigs(data: any) {
    const response = await apiClient.post(ENDPOINTS.ADMIN.CONFIGS, data);
    return response.data;
  },
};

