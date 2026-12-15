import { useAuthStore } from '@/store/auth.store';

export function useAuth() {
  const { user, token, isLoading, isAuthenticated, login, logout, register, initialize } =
    useAuthStore();

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    logout,
    register,
    initialize,
  };
}
