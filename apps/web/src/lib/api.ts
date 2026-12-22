import axios, { AxiosInstance, AxiosError } from 'axios';
import { AuthResponse, ApiError } from '@/types';

// In production the frontend is served from the same domain as the Next.js app.
// next.config.js rewrites /api/v1/* → BACKEND_URL/api/v1/* (set at build time), so we
// ALWAYS use a relative base URL ('/api/v1') in the browser so all requests go
// through the Next.js proxy rewrite and avoid CORS / baked-URL issues.
// In local dev the Next.js dev server also proxies the rewrites, so relative
// paths work there too.  An absolute URL is only needed for pure server-side
// Node code (which uses BACKEND_URL directly, not this client).
function resolveApiBase(): string {
  // Always use relative URL in the browser (client components, hooks, etc.)
  if (typeof window !== 'undefined') {
    return '/api/v1';
  }
  // Server-side: prefer BACKEND_URL (Railway runtime var), fall back to NEXT_PUBLIC_API_URL
  const configured = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!configured || configured === '') {
    return '/api/v1';
  }
  const withProto = /^https?:\/\//i.test(configured) ? configured : `https://${configured}`;
  const base = withProto.replace(/\/+$/, '');
  return base.endsWith('/api/v1') ? base : `${base}/api/v1`;
}
const API_BASE_URL = resolveApiBase();

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: Array<(token: string) => void> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use((config) => {
      const token = this.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError<ApiError>) => {
        const originalRequest = error.config as any;

        if (error.response?.status === 401 && !originalRequest._retry) {
          const isAuthEndpoint = originalRequest.url?.includes('/auth/login') ||
            originalRequest.url?.includes('/auth/register') ||
            originalRequest.url?.includes('/auth/refresh');
          if (isAuthEndpoint) {
            return Promise.reject(error);
          }

          if (!this.isRefreshing) {
            this.isRefreshing = true;
            try {
              const refreshToken = this.getRefreshToken();
              if (!refreshToken) {
                this.clearAuth();
                if (typeof window !== 'undefined' && !window.location.pathname.includes('/sign-in')) {
                  window.location.href = '/sign-in';
                }
                return Promise.reject(error);
              }

              const response = await this.client.post('/auth/refresh-tokens', { refreshToken });
              const { accessToken: token, refreshToken: newRefreshToken } = (response.data as any).data;
              this.setToken(token);
              this.setRefreshToken(newRefreshToken);

              this.isRefreshing = false;
              this.refreshSubscribers.forEach((subscriber) => subscriber(token));
              this.refreshSubscribers = [];

              originalRequest._retry = true;
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return this.client(originalRequest);
            } catch (refreshError) {
              this.isRefreshing = false;
              this.clearAuth();
              window.location.href = '/sign-in';
              return Promise.reject(refreshError);
            }
          }

          return new Promise((resolve) => {
            this.refreshSubscribers.push((token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(this.client(originalRequest));
            });
          });
        }

        return Promise.reject(error);
      }
    );
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private setToken(token: string) {
    localStorage.setItem('token', token);
  }

  private getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('refreshToken');
  }

  private setRefreshToken(token: string) {
    localStorage.setItem('refreshToken', token);
  }

  private clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
  }

  async get<T>(url: string, config = {}) {
    return this.client.get<T>(url, config);
  }

  async post<T>(url: string, data?: any, config = {}) {
    return this.client.post<T>(url, data, config);
  }

  async put<T>(url: string, data?: any, config = {}) {
    return this.client.put<T>(url, data, config);
  }

  async patch<T>(url: string, data?: any, config = {}) {
    return this.client.patch<T>(url, data, config);
  }

  async delete<T>(url: string, config = {}) {
    return this.client.delete<T>(url, config);
  }
}

export const api = new ApiClient();

// ─── Auth API ────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }),
  register: (email: string, password: string, firstName: string, lastName: string, role: string) =>
    api.post<AuthResponse>('/auth/register', { email, password, firstName, lastName, role }),
  me: () => api.get('/auth/me'),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh-tokens', { refreshToken }),
  logout: (refreshToken?: string | null) => api.post('/auth/logout', { refreshToken }),
  verifyEmail: (code: string, email?: string) =>
    api.post('/auth/verify-email', { code, ...(email ? { email } : {}) }),
  getProviders: () =>
    api.get<{ success: boolean; data: { google: boolean; linkedin: boolean; email: boolean } }>('/auth/providers'),
  resendVerification: (email: string) =>
    api.post('/auth/resend-verification', { email }),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) =>
    api.post('/auth/reset-password', { token, password }),
  // Exchange one-time OAuth code for access + refresh tokens (FIX-055)
  exchangeOAuthCode: (code: string) =>
    api.post('/auth/oauth/exchange', { code }),
  // Two-factor authentication
  verifyTwoFactorLogin: (tempToken: string, code: string) =>
    api.post('/auth/2fa/login', { tempToken, code }),
  enable2fa: () => api.post<{ success: boolean; data: { secret: string; otpauthUrl: string } }>('/auth/2fa/enable'),
  verify2fa: (code: string) => api.post('/auth/2fa/verify', { code }),
  disable2fa: (code?: string) => api.post('/auth/2fa/disable', { code }),
  twoFaStatus: () => api.get<{ success: boolean; data: { enabled: boolean } }>('/auth/2fa/status'),
};

// ─── Jobs API ─────────────────────────────────────────────────────────────────
// Backend: GET /  GET /saved  GET /:slug/similar  GET /:slug
//          POST /  PUT /:id  DELETE /:id
//          POST /:id/publish  POST /:id/pause  POST /:id/close  POST /:id/duplicate
//          GET /:id/applicants  GET /:id/analytics
//          POST /:id/save  DELETE /:id/save
export const jobsApi = {
  getJobs: (params?: any) => api.get('/jobs', { params }),
  getJobBySlug: (slug: string) => api.get(`/jobs/${slug}`),          // ✅ no /slug/ prefix
  getSimilarJobs: (slug: string, params?: any) => api.get(`/jobs/${slug}/similar`, { params }),
  getSavedJobs: (params?: any) => api.get('/jobs/saved', { params }),
  createJob: (data: any) => api.post('/jobs', data),
  updateJob: (id: string, data: any) => api.put(`/jobs/${id}`, data),
  deleteJob: (id: string) => api.delete(`/jobs/${id}`),
  publishJob: (id: string) => api.post(`/jobs/${id}/publish`),
  pauseJob: (id: string) => api.post(`/jobs/${id}/pause`),
  closeJob: (id: string) => api.post(`/jobs/${id}/close`),
  duplicateJob: (id: string) => api.post(`/jobs/${id}/duplicate`),
  getApplicants: (id: string, params?: any) => api.get(`/jobs/${id}/applicants`, { params }),
  getJobAnalytics: (id: string) => api.get(`/jobs/${id}/analytics`),
  saveJob: (id: string) => api.post(`/jobs/${id}/save`),
  unsaveJob: (id: string) => api.delete(`/jobs/${id}/save`),
};

// ─── Applications API ─────────────────────────────────────────────────────────
// Backend: POST /apply  GET /my  POST /bulk-status
//          GET /:id  PUT /:id/status  PUT /:id/notes  DELETE /:id/withdraw
export const applicationsApi = {
  applyToJob: (data: any) => api.post('/applications/apply', data),
  // Job seeker: GET /applications/my
  getMyApplications: (params?: any) => api.get('/applications/my', { params }),
  // Recruiter: GET /applications (with filters like jobId, status)
  getApplications: (params?: any) => api.get('/applications', { params }),
  getApplicationById: (id: string) => api.get(`/applications/${id}`),
  updateApplicationStatus: (id: string, status: string) =>
    api.put(`/applications/${id}/status`, { status }),           // ✅ PUT not PATCH
  updateNotes: (id: string, notes: string) =>
    api.put(`/applications/${id}/notes`, { notes }),
  withdrawApplication: (id: string) =>
    api.delete(`/applications/${id}/withdraw`),                   // ✅ DELETE not POST
  bulkUpdateStatus: (applicationIds: string[], status: string) =>
    api.post('/applications/bulk-status', { applicationIds, status }),
  exportCsv: (jobId?: string) =>
    api.get('/applications/export/csv', { params: jobId ? { jobId } : {}, responseType: 'blob' }),
};

// ─── Resumes API ──────────────────────────────────────────────────────────────
// Backend: GET /  POST /  GET /:id  PUT /:id  DELETE /:id
//          POST /:id/default  GET /:id/pdf
export const resumesApi = {
  getResumes: () => api.get('/resume'),
  getResumeById: (id: string) => api.get(`/resume/${id}`),
  createResume: (data: any) => api.post('/resume', data),
  importResume: (formData: FormData) => api.post('/resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateResume: (id: string, data: any) => api.put(`/resume/${id}`, data),
  deleteResume: (id: string) => api.delete(`/resume/${id}`),
  setPrimaryResume: (id: string) => api.post(`/resume/${id}/default`),
  generatePdf: (id: string) => api.get(`/resume/${id}/pdf`, { responseType: 'blob' }),
};

// ─── Interviews API ───────────────────────────────────────────────────────────
// Backend: GET /  POST /  GET /:id  PUT /:id  DELETE /:id/cancel
//          PUT /:id/status  POST /:id/panelists  DELETE /:id/panelists/:userId
//          POST /:id/feedback  GET /:id/feedback
export const interviewsApi = {
  getInterviews: (params?: any) => api.get('/interviews', { params }),
  getInterviewById: (id: string) => api.get(`/interviews/${id}`),
  scheduleInterview: (data: any) => api.post('/interviews', data),
  updateInterview: (id: string, data: any) => api.put(`/interviews/${id}`, data),
  cancelInterview: (id: string) => api.delete(`/interviews/${id}/cancel`),  // ✅ DELETE not POST
  updateStatus: (id: string, status: string) =>
    api.put(`/interviews/${id}/status`, { status }),
  addPanelist: (id: string, userId: string) =>
    api.post(`/interviews/${id}/panelists`, { userId }),
  removePanelist: (id: string, userId: string) =>
    api.delete(`/interviews/${id}/panelists/${userId}`),
  submitFeedback: (id: string, data: any) =>
    api.post(`/interviews/${id}/feedback`, data),
  getFeedback: (id: string) => api.get(`/interviews/${id}/feedback`),
};

// ─── Offers API ───────────────────────────────────────────────────────────────
// Backend: GET /  POST /  GET /:id  PUT /:id
//          POST /:id/send  PUT /:id/respond  DELETE /:id/withdraw
export const offersApi = {
  getOffers: (params?: any) => api.get('/offers', { params }),
  getOfferById: (id: string) => api.get(`/offers/${id}`),
  createOffer: (data: any) => api.post('/offers', data),
  updateOffer: (id: string, data: any) => api.put(`/offers/${id}`, data),
  sendOffer: (id: string) => api.post(`/offers/${id}/send`),
  respondToOffer: (id: string, status: 'ACCEPTED' | 'DECLINED' | 'REJECTED') =>
    api.put(`/offers/${id}/respond`, { response: status === 'REJECTED' ? 'DECLINED' : status }),  // schema uses DECLINED not REJECTED
  withdrawOffer: (id: string) => api.delete(`/offers/${id}/withdraw`),
};

// ─── Companies API ────────────────────────────────────────────────────────────
export const companiesApi = {
  getCompanies: (params?: any) => api.get('/companies', { params }),
  getCompanyById: (id: string) => api.get(`/companies/${id}`),
  getCompanyBySlug: (slug: string) => api.get(`/companies/${slug}`),
};

// ─── Profile API ──────────────────────────────────────────────────────────────
// Backend: GET /  PUT /  GET /completion-score
//          GET|POST|PUT|DELETE /work-experiences(/:id)
//          GET|POST|PUT|DELETE /education(/:id)
//          GET|POST|DELETE /skills(/:id)
//          GET|POST|PUT|DELETE /certifications(/:id)
//          GET|POST|DELETE /languages(/:id)
//          GET|PUT /job-preferences
export const profileApi = {
  getProfile: () => api.get('/profile'),
  updateProfile: (data: any) => api.put('/profile', data),
  getCompletionScore: () => api.get('/profile/completion-score'),
  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  // Work experiences
  getWorkExperiences: () => api.get('/profile/work-experiences'),
  addExperience: (data: any) => api.post('/profile/work-experiences', data),  // ✅ /work-experiences not /experience
  updateExperience: (id: string, data: any) => api.put(`/profile/work-experiences/${id}`, data),
  deleteExperience: (id: string) => api.delete(`/profile/work-experiences/${id}`),
  // Education
  getEducation: () => api.get('/profile/education'),
  addEducation: (data: any) => api.post('/profile/education', data),
  updateEducation: (id: string, data: any) => api.put(`/profile/education/${id}`, data),
  deleteEducation: (id: string) => api.delete(`/profile/education/${id}`),
  // Skills
  getSkills: () => api.get('/profile/skills'),
  addSkill: (data: any) => api.post('/profile/skills', data),
  deleteSkill: (id: string) => api.delete(`/profile/skills/${id}`),
  // Certifications
  getCertifications: () => api.get('/profile/certifications'),
  addCertification: (data: any) => api.post('/profile/certifications', data),
  updateCertification: (id: string, data: any) => api.put(`/profile/certifications/${id}`, data),
  deleteCertification: (id: string) => api.delete(`/profile/certifications/${id}`),
  // Languages
  getLanguages: () => api.get('/profile/languages'),
  addLanguage: (data: any) => api.post('/profile/languages', data),
  deleteLanguage: (id: string) => api.delete(`/profile/languages/${id}`),
  // Job preferences
  getJobPreferences: () => api.get('/profile/job-preferences'),
  updatePreferences: (data: any) => api.put('/profile/job-preferences', data),
};

// ─── Messages API ─────────────────────────────────────────────────────────────
// Backend: GET /unread-count  GET /conversations  POST /conversations
//          GET /conversations/:id/messages  POST /conversations/:id/messages
//          PUT /conversations/:id/read
export const messagesApi = {
  getUnreadCount: () => api.get('/messages/unread-count'),
  getConversations: (params?: any) => api.get('/messages/conversations', { params }),
  startConversation: (data: any) => api.post('/messages/conversations', data),
  getMessages: (conversationId: string, params?: any) =>
    api.get(`/messages/conversations/${conversationId}/messages`, { params }),  // ✅ /messages suffix
  sendMessage: (conversationId: string, content: string) =>
    api.post(`/messages/conversations/${conversationId}/messages`, { content }),
  markAsRead: (conversationId: string) =>
    api.put(`/messages/conversations/${conversationId}/read`),  // ✅ PUT not POST
};

// ─── Notifications API ────────────────────────────────────────────────────────
// Backend: GET /  GET /unread-count  GET /preferences  PUT /preferences
//          PUT /read-all  PUT /:id/read
export const notificationsApi = {
  getNotifications: (params?: any) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  getPreferences: () => api.get('/notifications/preferences'),
  updatePreferences: (data: any) => api.put('/notifications/preferences', data),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),   // ✅ PUT not POST
  markAllAsRead: () => api.put('/notifications/read-all'),             // ✅ PUT not POST
};

// ─── Counseling API ───────────────────────────────────────────────────────────
export const counselingApi = {
  // Public / job-seeker side
  getCounselors: (params?: any) => api.get('/counseling', { params }),
  getCounselorById: (id: string) => api.get(`/counseling/${id}`),
  bookSession: (data: any) => api.post('/counseling/book', data),
  submitReview: (sessionId: string, data: any) =>
    api.post(`/counseling/sessions/${sessionId}/review`, data),
  // Shared
  getSessions: (params?: any) => api.get('/counseling/sessions', { params }),
  getSessionById: (id: string) => api.get(`/counseling/sessions/${id}`),
  // Counselor side
  updateSessionStatus: (id: string, status: string, notes?: string) =>
    api.put(`/counseling/sessions/${id}/status`, { status, ...(notes ? { notes } : {}) }),
  addSessionNotes: (id: string, notes: string) =>
    api.post(`/counseling/sessions/${id}/notes`, { notes }),
  getEarnings: () => api.get('/counseling/earnings'),
  getCounselorProfile: () => api.get('/counseling/profile'),
  updateCounselorProfile: (data: any) => api.put('/counseling/profile', data),
  setAvailability: (data: any) => api.post('/counseling/availability', data),
  getAvailability: () => api.get('/counseling/availability'),
};

// ─── Analytics API ────────────────────────────────────────────────────────────
export const analyticsApi = {
  getJobSeekerDashboard: () => api.get('/analytics/job-seeker'),
  getRecruiterDashboard: () => api.get('/analytics/recruiter'),
  getApplicationStats: (params?: any) => api.get('/analytics/applications', { params }),
  getProfileStats: (params?: any) => api.get('/analytics/profile', { params }),
  getRecruiterStats: (params?: any) => api.get('/analytics/recruiter', { params }),
};

// ─── AI API ───────────────────────────────────────────────────────────────────
export const aiApi = {
  getJobMatches: (params?: any) => api.get('/ai/job-matches', { params }),
  optimizeResume: (resumeId: string, jobDescription: string) =>
    api.post('/ai/optimize-resume', { resumeId, jobDescription }),
  generateCoverLetter: (jobId: string) =>
    api.post('/ai/generate-cover-letter', { jobId }),
  analyzeATS: (data: { resumeText: string }) =>
    api.post('/ai/ats-analyze', data),
  generateInterviewPrep: (data: { job: any }) =>
    api.post('/ai/interview-prep', data),
  rankCandidates: (data: { jobId: string; applicationIds: string[] }) =>
    api.post('/ai/rank-candidates', data),
};

// ─── Search API ───────────────────────────────────────────────────────────────
export const searchApi = {
  search: (q: string, type: string) =>
    api.get('/search', { params: { q, type } }),
};

// ─── Blog / Content API ───────────────────────────────────────────────────────
export const blogApi = {
  getPosts: (params?: { page?: number; limit?: number; category?: string; search?: string }) =>
    api.get('/content/blog', { params }),
  getPostBySlug: (slug: string) => api.get(`/content/blog/${slug}`),
  getPostById: (id: string) => api.get(`/content/blog/${id}`),
};

// ─── Courses API ──────────────────────────────────────────────────────────────
// Backend: mounted at /api/v1/content → GET /courses, GET /courses/:id
export const coursesApi = {
  getCourses: (params?: any) => api.get('/content/courses', { params }),  // ✅ /content/courses
  getCourseById: (id: string) => api.get(`/content/courses/${id}`),
  getMyProgress: () => api.get('/content/courses/my/progress'),
  enroll: (id: string) => api.put(`/content/courses/${id}/progress`, { progress: 0, status: 'enrolled' }),
  updateProgress: (id: string, progress: number, status?: string) =>
    api.put(`/content/courses/${id}/progress`, { progress, status }),
};

export const subscriptionApi = {
  getCurrent: () => api.get('/subscription/current'),
  getPlans: () => api.get('/subscription/plans'),
  createCheckout: (planId: string) => api.post('/subscription/checkout', { planId }),
  createPortal: () => api.post('/subscription/portal'),
  cancel: () => api.post('/subscription/cancel'),
};

// ─── Saved Searches / Job Alerts ───────────────────────────────────────────────
export const savedSearchApi = {
  list: () => api.get('/jobs/searches'),
  create: (data: { name?: string; query?: string; filters?: any; alertEnabled?: boolean }) =>
    api.post('/jobs/searches', data),
  remove: (id: string) => api.delete(`/jobs/searches/${id}`),
};
