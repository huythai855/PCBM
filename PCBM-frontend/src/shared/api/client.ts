import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Add JWT token
apiClient.interceptors.request.use(
  (config) => {
    // Skip adding token for login/register endpoints
    const isAuthEndpoint = 
      config.url?.includes('/auth/login') || 
      config.url?.includes('/auth/register') ||
      config.url?.includes('/admin/auth/login');
    
    console.log('🔍 Request interceptor:', {
      url: config.url,
      isAuthEndpoint,
      hasTokenInStorage: !!localStorage.getItem('token')
    });
    
    if (!isAuthEndpoint) {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('✅ Added token to request');
      }
    } else {
      console.log('⏭️ Skipping token for auth endpoint');
    }
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor: Handle errors
apiClient.interceptors.response.use(
  (response) => {
    console.log('✅ Response success:', {
      url: response.config.url,
      status: response.status,
      dataKeys: Object.keys(response.data || {})
    });
    return response;
  },
  (error) => {
    console.error('❌ Response error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data
    });
    
    if (error.response?.status === 401) {
      console.log('🚨 401 Unauthorized detected');
      
      // Don't redirect if we're on login page or calling login endpoint
      const isLoginPage = window.location.pathname === '/login';
      const isLoginEndpoint = error.config?.url?.includes('/auth/login') || 
                             error.config?.url?.includes('/admin/auth/login');
      
      if (!isLoginPage && !isLoginEndpoint) {
        console.log('🔄 Clearing auth and redirecting to login');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      } else {
        console.log('⏭️ On login page - not redirecting, letting error propagate');
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;


