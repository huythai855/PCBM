import { useAuthStore } from '@/app/store';

export const useAuth = () => {
  const { user, token, isAuthenticated, login, logout } = useAuthStore();
  
  // Backend returns roles as string, normalize it
  const userRole = user?.roles || user?.role;
  
  return {
    user,
    token,
    isAuthenticated,
    login,
    logout,
    isAdmin: userRole === 'admin',
    isPlayer: userRole === 'player',
  };
};


