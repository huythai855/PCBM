// API Endpoints
export const ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
  },
  ADMIN_AUTH: {
    LOGIN: '/admin/auth/login',
    LOGOUT: '/admin/auth/logout',
  },
  
  // Admin
  ADMIN: {
    USERS: '/admin/users',
    ITEMS: '/admin/items',
    LOGS: {
      EVENTS: '/admin/logs/events',
      AUDITS: '/admin/logs/audits',
    },
    ANALYTICS: {
      ACTIVE_USERS: '/admin/analytics/active-users',
      GLOBAL_NET_WORTH: '/admin/analytics/global-net-worth',
      LATENCY: '/admin/analytics/latency',
      ERROR_RATE: '/admin/analytics/error-rate',
    },
    SUSPECTS: '/admin/suspect', // Backend uses singular
    TICKETS: '/admin/tickets',
    CONFIGS: '/admin/configs',
  },
  
  // Player
  PROFILE: '/profiles',
  CRAFT_SHOP: '/craft-shop',
  MARKET: '/market',
  MERCHANT: '/merchant',
  RANKINGS: '/rankings',
};


