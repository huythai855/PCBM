import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';

const USE_MOCK = false; // Connected to real backend

export const rankingsApi = {
  async getRankings(params?: any) {
    const { metric = 'level', scope = 'global', offset = 0, limit = 10 } = params || {};
    const response = await apiClient.get(ENDPOINTS.RANKINGS, {
      params: { metric, scope, offset, limit },
    });
    return response.data;
  },
};

