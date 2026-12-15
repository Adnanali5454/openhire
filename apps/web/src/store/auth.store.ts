import { create } from 'zustand';
import { User, AuthResponse, UserRole } from '@/types';
import { authApi } from '@/lib/api';
import { initSocket, closeSocket } from '@/lib/socket';

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, firstName: string, lastName: string, role: UserRole) => Promise<{ emailVerified: boolean }>;
  refreshToken: () => Promise<void>;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user: User) => set({ user }),

  setToken: (token: string) => {
    set({ token });
    localStorage.setItem('token', token);
    document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
  },

  setTokens: (accessToken: string, refreshToken: string) => {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    document.cookie = `token=${accessToken}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
    set({ token: accessToken, isAuthenticated: true });
    initSocket(accessToken);
  },

  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true });
      const response = await authApi.login(email, password);
      const { user, tokens } = (response.data as any).data;
      const token = tokens.accessToken;
      const refreshToken = tokens.refreshToken;

      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', refreshToken);
      document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;

      set({ user, token, isAuthenticated: true });

      if (token) {
        initSocket(token);
      }
    } catch (error) {
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role: UserRole
  ) => {
    try {
      set({ isLoading: true });
      const response = await authApi.register(email, password, firstName, lastName, role);
      const { user, tokens } = (response.data as any).data;
      const token = tokens.accessToken;
      const refreshToken = tokens.refreshToken;

      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', refreshToken);
      document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;

      set({ user, token, isAuthenticated: true });

      if (token) {
        initSocket(token);
      }
      return { emailVerified: user.emailVerified as boolean };
    } catch (error) {
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      set({ isLoading: true });
      const refreshToken = localStorage.getItem('refreshToken');
      await authApi.logout(refreshToken);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      document.cookie = 'token=; path=/; max-age=0; SameSite=Lax';
      closeSocket();
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  refreshToken: async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) throw new Error('No refresh token');

      const response = await authApi.refresh(refreshToken);
      const { accessToken: newToken, refreshToken: newRefreshToken } = (response.data as any).data;

      localStorage.setItem('token', newToken);
      localStorage.setItem('refreshToken', newRefreshToken);
      document.cookie = `token=${newToken}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;

      set({ token: newToken });
    } catch (error) {
      get().logout();
      throw error;
    }
  },

  initialize: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        set({ isLoading: false });
        return;
      }

      set({ token, isLoading: true });
      document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
      const response = await authApi.me();
      const user = (response.data as any).data as User;

      set({ user, isAuthenticated: true });

      if (token) {
        initSocket(token);
      }
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      set({ user: null, token: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },
}));
