import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';

const USE_MOCK = false; // Connected to real backend

export const analyticsApi = {
  async getActiveUsers(params?: any) {
    const response = await apiClient.get(ENDPOINTS.ADMIN.ANALYTICS.ACTIVE_USERS, { params });
    return response.data;
  },

  async getGlobalNetWorth(params?: any) {
    const response = await apiClient.get(ENDPOINTS.ADMIN.ANALYTICS.GLOBAL_NET_WORTH, { params });
    return response.data;
  },

  async getLatency(params?: any) {
    const response = await apiClient.get(ENDPOINTS.ADMIN.ANALYTICS.LATENCY, { params });
    return response.data;
  },

  async getErrorRate(params?: any) {
    const response = await apiClient.get(ENDPOINTS.ADMIN.ANALYTICS.ERROR_RATE, { params });
    return response.data;
  },
};

