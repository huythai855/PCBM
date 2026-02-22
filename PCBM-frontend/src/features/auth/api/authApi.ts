import apiClient from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { LoginResponse } from '@/shared/types/api.types';
import { mockLogin, mockRegister } from '@/shared/api/mock/auth.mock';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  fullname: string;
  dob: string;
  email: string;
  username: string;
  password: string;
}

const USE_MOCK = false; // Connected to real backend

export const authApi = {
  // Player login
  async login(data: LoginRequest): Promise<LoginResponse> {
    if (USE_MOCK) {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      try {
        return mockLogin(data.username, data.password);
      } catch (error: any) {
        throw { response: { data: { message: error.message } } };
      }
    }
    const response = await apiClient.post(ENDPOINTS.AUTH.LOGIN, data);
    // Backend returns access_token, map it to token for consistency
    return {
      ...response.data,
      token: response.data.access_token,
    };
  },

  // Admin login
  async adminLogin(data: LoginRequest): Promise<LoginResponse> {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 500));
      try {
        return mockLogin(data.username, data.password);
      } catch (error: any) {
        throw { response: { data: { message: error.message } } };
      }
    }
    // Backend expects email in username field for admin login
    const response = await apiClient.post(ENDPOINTS.ADMIN_AUTH.LOGIN, data);
    // Backend returns access_token, map it to token for consistency
    return {
      ...response.data,
      token: response.data.access_token,
    };
  },

  // Register (player only)
  async register(data: RegisterRequest): Promise<LoginResponse> {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockRegister(data);
    }
    const response = await apiClient.post(ENDPOINTS.AUTH.REGISTER, data);
    // Backend returns user data without token for register
    return {
      ...response.data,
      token: null, // No auto-login after registration
    };
  },

  // Logout
  async logout(): Promise<void> {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 200));
      return;
    }
    // Logout is client-side only (clear localStorage)
    // Backend has endpoint but doesn't do anything with stateless JWT
    await apiClient.delete(ENDPOINTS.AUTH.LOGOUT).catch(() => {});
  },
};

