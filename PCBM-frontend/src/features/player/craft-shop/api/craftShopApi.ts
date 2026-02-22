import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';

const USE_MOCK = false; // Connected to real backend

export const craftShopApi = {
  async getItemGroups() {
    const response = await apiClient.get(`${ENDPOINTS.CRAFT_SHOP}/item-groups`);
    return response.data;
  },

  async getMyOrders() {
    const response = await apiClient.get(`${ENDPOINTS.CRAFT_SHOP}/orders`);
    return response.data;
  },

  async createOrder(data: { itemGroupId: string; quantity: number }) {
    const response = await apiClient.post(`${ENDPOINTS.CRAFT_SHOP}/orders`, data);
    return response.data;
  },

  async getOrder(orderId: string) {
    const response = await apiClient.get(`${ENDPOINTS.CRAFT_SHOP}/orders/${orderId}`);
    return response.data;
  },

  async collectOrder(orderId: string) {
    const response = await apiClient.get(`${ENDPOINTS.CRAFT_SHOP}/orders/${orderId}/collect`);
    return response.data;
  },
};

