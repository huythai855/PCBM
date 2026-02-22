import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';

const USE_MOCK = false; // Connected to real backend

export const ticketsApi = {
  async getTickets(params?: any) {
    const { status, time_start, time_end, offset = 0, limit = 10 } = params || {};
    const response = await apiClient.get(ENDPOINTS.ADMIN.TICKETS, {
      params: { status, time_start, time_end, offset, limit },
    });
    return response.data;
  },

  async updateTicket(ticketId: string, data: any) {
    const response = await apiClient.patch(`${ENDPOINTS.ADMIN.TICKETS}/${ticketId}`, data);
    return response.data;
  },

  async replyTicket(ticketId: string, data: { message: string }) {
    const response = await apiClient.post(`${ENDPOINTS.ADMIN.TICKETS}/${ticketId}/reply`, data);
    return response.data;
  },
};

