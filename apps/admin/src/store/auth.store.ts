import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AdminUser } from '@/types'

interface AuthStore {
  isAuthenticated: boolean
  admin: AdminUser | null
  token: string | null
  error: string | null

  login: (email: string, password: string) => Promise<void>
  logout: () => void
  initialize: () => void
  setAdminUser: (user: AdminUser) => void
  setToken: (token: string) => void
  clearError: () => void
}

// Use relative '/api/v1' in production (proxied by Next.js rewrites).
// In local dev, set NEXT_PUBLIC_API_BASE_URL=http://localhost:4000.
function resolveBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!configured || configured === '') return '/api/v1';
  const raw = configured.replace(/\/+$/, '');
  return raw.endsWith('/api/v1') ? raw : `${raw}/api/v1`;
}
const apiBaseUrl = resolveBase()

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      admin: null,
      token: null,
      error: null,

      login: async (email: string, password: string) => {
        try {
          const response = await fetch(`${apiBaseUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
          })

          if (!response.ok) {
            throw new Error('Invalid credentials')
          }

          const json = await response.json()
          // Backend returns { success: true, data: { user, tokens: { accessToken, refreshToken } } }
          const user = json.data?.user ?? json.user ?? null
          const token = json.data?.tokens?.accessToken ?? json.data?.token ?? json.token ?? null

          if (!token) throw new Error('Invalid credentials')

          // Security: only ADMIN role users may access this panel
          if (user?.role !== 'ADMIN') {
            throw new Error('Access denied. This panel is restricted to administrators only.')
          }

          set({
            isAuthenticated: true,
            admin: user,
            token,
            error: null
          })

          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('admin_token', token)
          }
          if (typeof document !== 'undefined') {
            document.cookie = `admin_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Login failed'
          set({ error: message })
          throw error
        }
      },

      logout: () => {
        set({
          isAuthenticated: false,
          admin: null,
          token: null,
          error: null
        })
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem('admin_token')
        }
        if (typeof document !== 'undefined') {
          document.cookie = 'admin_token=; path=/; max-age=0; SameSite=Lax'
        }
      },

      initialize: () => {
        if (typeof localStorage !== 'undefined') {
          const token = localStorage.getItem('admin_token')
          if (token) {
            set({ token, isAuthenticated: true })
            if (typeof document !== 'undefined') {
              document.cookie = `admin_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`
            }
          }
        }
      },

      setAdminUser: (user: AdminUser) => {
        set({ admin: user })
      },

      setToken: (token: string) => {
        set({ token, isAuthenticated: true })
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('admin_token', token)
        }
      },

      clearError: () => {
        set({ error: null })
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        admin: state.admin,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)
