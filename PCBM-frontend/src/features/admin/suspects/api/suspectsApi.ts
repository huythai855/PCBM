import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';

const USE_MOCK = false; // Connected to real backend

export const suspectsApi = {
  async getSuspects(params?: any) {
    const { status, time_start, time_end, offset = 0, limit = 10 } = params || {};
    // Note: Backend endpoint is /admin/suspect (singular), not /admin/suspects
    const response = await apiClient.get(ENDPOINTS.ADMIN.SUSPECTS, {
      params: { status, time_start, time_end, offset, limit },
    });
    return response.data;
  },

  async getSuspectDetail(suspectId: string) {
    // Note: Backend endpoint is /admin/suspect (singular)
    const response = await apiClient.get(`${ENDPOINTS.ADMIN.SUSPECTS}/${suspectId}`);
    return response.data;
  },
};

