import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';

const USE_MOCK = false; // Connected to real backend

export const merchantApi = {
  async createTrade(data: { itemsGive: Array<{ itemId: string; quantity: number }> }) {
    const response = await apiClient.post(`${ENDPOINTS.MERCHANT}/trades`, data);
    return response.data;
  },
};

