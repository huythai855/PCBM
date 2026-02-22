import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';

const USE_MOCK = false; // Connected to real backend

export const marketApi = {
  async getMarketItems(params?: any) {
    const { offset = 0, limit = 100, sort_by = 'price', order = 'asc' } = params || {};
    const response = await apiClient.get(`${ENDPOINTS.MARKET}/items`, {
      params: { offset, limit, sort_by, order },
    });
    return response.data;
  },

  async getMarketItemById(listingId: string) {
    const response = await apiClient.get(`${ENDPOINTS.MARKET}/items/${listingId}`);
    return response.data;
  },

  async buyItem(listingId: string, data: { quantity: number }) {
    const response = await apiClient.post(`${ENDPOINTS.MARKET}/listings/${listingId}/buy`, data);
    return response.data;
  },

  async listItem(data: { itemId: string; quantity: number; unitPrice: number }) {
    const response = await apiClient.post(`${ENDPOINTS.MARKET}/listings`, data);
    return response.data;
  },

  async cancelListing(listingId: string) {
    const response = await apiClient.delete(`${ENDPOINTS.MARKET}/listings/${listingId}`);
    return response.data;
  },

  async collectEarnings(listingId: string) {
    const response = await apiClient.post(`${ENDPOINTS.MARKET}/listings/${listingId}/collect`);
    return response.data;
  },
};

