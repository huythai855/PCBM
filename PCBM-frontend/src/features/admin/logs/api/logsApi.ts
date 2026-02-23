import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';

const USE_MOCK = false; // Connected to real backend

export const logsApi = {
  // Event Logs
  async getEventLogs(params?: any) {
    const { type, time_start, time_end, offset = 0, limit = 10 } = params || {};
    const response = await apiClient.get(ENDPOINTS.ADMIN.LOGS.EVENTS, {
      params: { type, time_start, time_end, offset, limit },
    });
    return response.data;
  },

  async getEventLogDetail(eventId: string) {
    const response = await apiClient.get(`${ENDPOINTS.ADMIN.LOGS.EVENTS}/${eventId}`);
    return response.data;
  },

  // Audit Logs
  async getAuditLogs(params?: any) {
    const { type, time_start, time_end, offset = 0, limit = 10 } = params || {};
    const response = await apiClient.get(ENDPOINTS.ADMIN.LOGS.AUDITS, {
      params: { type, time_start, time_end, offset, limit },
    });
    return response.data;
  },

  async getAuditLogDetail(auditId: string) {
    const response = await apiClient.get(`${ENDPOINTS.ADMIN.LOGS.AUDITS}/${auditId}`);
    return response.data;
  },
};

