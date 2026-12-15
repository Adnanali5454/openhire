import axios, { AxiosInstance } from 'axios'
import {
  User, Job, Company, Application, BlogPost, Course, Subscription,
  RevenueMetrics, DiscountCode, Report, CounselorApplication, AuditLogEntry,
  PlatformSettings, AIHealthStatus, LoginRequest, LoginResponse,
  UserListResponse, JobListResponse, CompanyListResponse, ApplicationListResponse,
  BlogListResponse, CourseListResponse, SubscriptionListResponse,
  DiscountCodeListResponse, ReportListResponse, CounselorListResponse,
  AuditLogResponse, DashboardMetrics, DashboardCharts
} from '@/types'

// In production, use relative '/api/v1' so Next.js rewrites proxy to the backend.
// In local dev, NEXT_PUBLIC_API_BASE_URL=http://localhost:4000 is set.
function resolveAdminApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!configured || configured === '') return '/api/v1';
  const raw = configured.replace(/\/+$/, '');
  return raw.endsWith('/api/v1') ? raw : `${raw}/api/v1`;
}
const baseURL = resolveAdminApiBase()

const api: AxiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('admin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint = error.config?.url?.includes('/auth/login') ||
      error.config?.url?.includes('/auth/register')
    if (error.response?.status === 401 && !isAuthEndpoint) {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('admin_token')
      }
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (data: LoginRequest) => api.post<LoginResponse>('/auth/login', data),
  logout: () => api.post('/auth/logout')
}

export const usersApi = {
  list: (page?: number, pageSize?: number, role?: string, status?: string) =>
    api.get<UserListResponse>('/admin/users', { params: { page, limit: pageSize, role, status } }),
  getById: (id: string) => api.get<User>(`/admin/users/${id}`),
  resetPassword: (id: string) => api.post(`/admin/users/${id}/reset-password`, {}),
  impersonate: (id: string) => api.post(`/admin/users/${id}/impersonate`, {}),
  delete: (id: string) => api.delete(`/admin/users/${id}`),
  updateStatus: (id: string, status: string) => api.put(`/admin/users/${id}/status`, { status })
}

export const jobsApi = {
  list: (page?: number, pageSize?: number, status?: string, company?: string) =>
    api.get<JobListResponse>('/admin/jobs', { params: { page, limit: pageSize, status, company } }),
  getById: (id: string) => api.get<Job>(`/admin/jobs/${id}`),
  feature: (id: string) => api.put(`/admin/jobs/${id}/status`, { status: 'FEATURED' }),
  unfeature: (id: string) => api.put(`/admin/jobs/${id}/status`, { status: 'ACTIVE' }),
  delete: (id: string) => api.delete(`/admin/jobs/${id}`)
}

export const companiesApi = {
  list: (page?: number, pageSize?: number, search?: string) =>
    api.get<CompanyListResponse>('/admin/companies', { params: { page, limit: pageSize, search } }),
  getById: (id: string) => api.get<Company>(`/admin/companies/${id}`),
  verify: (id: string) => api.put(`/admin/companies/${id}/verify`, { verified: true }),
  unverify: (id: string) => api.put(`/admin/companies/${id}/verify`, { verified: false }),
  delete: (id: string) => api.delete(`/admin/companies/${id}`)
}

export const applicationsApi = {
  list: (page?: number, pageSize?: number, status?: string, company?: string) =>
    api.get<ApplicationListResponse>('/admin/applications', { params: { page, pageSize, status, company } }),
  getById: (id: string) => api.get<Application>(`/admin/applications/${id}`)
}

export const blogApi = {
  list: (page?: number, pageSize?: number, search?: string) =>
    api.get<BlogListResponse>('/admin/blog', { params: { page, limit: pageSize, search } }),
  getById: (id: string) => api.get<BlogPost>(`/admin/blog/${id}`),
  create: (data: Partial<BlogPost>) => api.post<BlogPost>('/admin/blog', data),
  update: (id: string, data: Partial<BlogPost>) => api.put<BlogPost>(`/admin/blog/${id}`, data),
  publish: (id: string) => api.put(`/admin/blog/${id}`, { status: 'PUBLISHED' }),
  unpublish: (id: string) => api.put(`/admin/blog/${id}`, { status: 'DRAFT' }),
  delete: (id: string) => api.delete(`/admin/blog/${id}`)
}

export const coursesApi = {
  list: (page?: number, pageSize?: number) =>
    api.get<CourseListResponse>('/admin/courses', { params: { page, limit: pageSize } }),
  getById: (id: string) => api.get<Course>(`/admin/courses/${id}`),
  create: (data: Partial<Course>) => api.post<Course>('/admin/courses', data),
  update: (id: string, data: Partial<Course>) => api.put<Course>(`/admin/courses/${id}`, data),
  delete: (id: string) => api.delete(`/admin/courses/${id}`)
}

export const subscriptionsApi = {
  list: (page?: number, pageSize?: number, userId?: string, tier?: string) =>
    api.get<SubscriptionListResponse>('/admin/subscriptions', { params: { page, limit: pageSize, userId, tier } }),
  getById: (id: string) => api.get<Subscription>(`/admin/subscriptions/${id}`)
}

export const revenueApi = {
  getMetrics: () => api.get<RevenueMetrics>('/admin/revenue'),
  getPaymentRecords: (page?: number, pageSize?: number) =>
    api.get('/admin/revenue', { params: { page, pageSize } })
}

export const discountCodesApi = {
  list: (page?: number, pageSize?: number) =>
    api.get<DiscountCodeListResponse>('/admin/discount-codes', { params: { page, pageSize } }),
  create: (data: Partial<DiscountCode>) => api.post<DiscountCode>('/admin/discount-codes', data),
  update: (id: string, data: Partial<DiscountCode>) => api.put<DiscountCode>(`/admin/discount-codes/${id}`, data),
  delete: (id: string) => api.delete(`/admin/discount-codes/${id}`)
}

export const reportsApi = {
  list: (page?: number, pageSize?: number, status?: string, type?: string) =>
    api.get<ReportListResponse>('/admin/reports', { params: { page, limit: pageSize, status, type } }),
  getById: (id: string) => api.get<Report>(`/admin/reports/${id}`),
  resolve: (id: string, action: string, notes?: string) =>
    api.put(`/admin/reports/${id}/resolve`, { action, notes })
}

export const counselorsApi = {
  listApplications: (page?: number, pageSize?: number, status?: string) =>
    api.get<CounselorListResponse>('/admin/counselors', { params: { page, limit: pageSize, status } }),
  approve: (id: string) => api.put(`/admin/counselors/${id}/approve`, {}),
  reject: (id: string, reason?: string) => api.put(`/admin/counselors/${id}/reject`, { reason })
}

export const auditApi = {
  list: (page?: number, pageSize?: number, adminId?: string, action?: string) =>
    api.get<AuditLogResponse>('/admin/audit', { params: { page, limit: pageSize, adminId, action } })
}

export const settingsApi = {
  getSettings: () => api.get<PlatformSettings>('/admin/settings'),
  updateSettings: (data: Partial<PlatformSettings>) => api.put<PlatformSettings>('/admin/settings', data)
}

export const aiHealthApi = {
  getStatus: () => api.get('/admin/ai/status'),
  testConnection: (url?: string) => api.post('/admin/ai/test-connection', { url }),
}


export const dashboardApi = {
  getMetrics: () => api.get<DashboardMetrics>('/admin/dashboard/metrics'),
  getCharts: () => api.get<DashboardCharts>('/admin/dashboard/charts')
}

export const interviewsApi = {
  list: (page?: number, pageSize?: number, status?: string) =>
    api.get('/interviews', { params: { page, pageSize, status } }),
  getById: (id: string) => api.get(`/interviews/${id}`),
  updateStatus: (id: string, status: string) => api.put(`/interviews/${id}/status`, { status }),
  cancel: (id: string) => api.delete(`/interviews/${id}/cancel`),
}
// Note: interviews and offers use the shared routes (auth-gated, role-aware)
// An admin user's token passes authenticate and gets all records via the existing controllers

export const offersApi = {
  list: (page?: number, pageSize?: number, status?: string) =>
    api.get('/offers', { params: { page, pageSize, status } }),
  getById: (id: string) => api.get(`/offers/${id}`),
  withdraw: (id: string) => api.delete(`/offers/${id}/withdraw`),
}

export const notificationsAdminApi = {
  broadcast: (data: { title: string; message: string; type: string; targetRole?: string }) =>
    api.post('/admin/notifications/broadcast', data),
  list: (page?: number, pageSize?: number) =>
    api.get('/admin/notifications', { params: { page, pageSize } }),
}

export default api
