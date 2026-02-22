import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { mockItems } from '@/shared/api/mock/items.mock';

const USE_MOCK = false; // Connected to real backend

export const itemsApi = {
  async getItems(params?: any) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        items: mockItems,
        pagination: {
          offset: 0,
          limit: 20,
          total: mockItems.length,
        },
      };
    }
    const { sort_by = 'name', order = 'asc', offset = 0, limit = 10, group_id, rarity } = params || {};
    const response = await apiClient.get(ENDPOINTS.ADMIN.ITEMS, {
      params: { sort_by, order, offset, limit, group_id, rarity },
    });
    return response.data;
  },

  async getItemById(itemId: string) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return mockItems.find(item => item.id === itemId);
    }
    const response = await apiClient.get(`${ENDPOINTS.ADMIN.ITEMS}/${itemId}`);
    return response.data;
  },

  async createItem(data: any) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 400));
      return {
        message: 'Tạo vật phẩm thành công!',
        item: {
          id: 'item_' + Date.now(),
          ...data,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      };
    }
    const response = await apiClient.post(ENDPOINTS.ADMIN.ITEMS + '/', data);
    return response.data;
  },

  async updateItem(itemId: string, data: any) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 400));
      return {
        message: 'Cập nhật vật phẩm thành công!',
        item: {
          id: itemId,
          ...data,
          updatedAt: new Date().toISOString(),
        },
      };
    }
    const response = await apiClient.patch(`${ENDPOINTS.ADMIN.ITEMS}/${itemId}`, data);
    return response.data;
  },

  async deprecateItem(itemId: string) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 400));
      return {
        message: 'Hủy niêm yết vật phẩm thành công!',
      };
    }
    const response = await apiClient.delete(`${ENDPOINTS.ADMIN.ITEMS}/${itemId}/deprecate`);
    return response.data;
  },
};


