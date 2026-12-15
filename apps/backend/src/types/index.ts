export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface PaginationQuery {
  page?: number | string;
  limit?: number | string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface FileUploadResult {
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface OTPData {
  code: string;
  expiresAt: Date;
  type: 'EMAIL_VERIFY' | 'PASSWORD_RESET' | 'LOGIN_2FA';
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface JWTPayload {
  id: string;
  email: string;
  role: string;
  emailVerified?: boolean;
  iat?: number;
  exp?: number;
}

export interface SubscriptionFeatures {
  jobsPerMonth: number;
  applicationsPerMonth: number;
  canDownloadResumeDatabase: boolean;
  canScheduleInterviews: boolean;
  canUseAI: boolean;
  canAccessAnalytics: boolean;
  prioritySupport: boolean;
  customBranding: boolean;
  whiteLabel: boolean;
}

export interface AIJobMatchResult {
  score: number;
  breakdown: {
    skillMatch: number;
    experienceMatch: number;
    educationMatch: number;
    locationMatch: number;
  };
  gaps: string[];
  strengths: string[];
}

export interface InterviewFeedbackScores {
  technicalSkills: number;
  communication: number;
  problemSolving: number;
  collaboration: number;
  cultureFit: number;
}

export interface CounselorEarnings {
  totalEarnings: number;
  completedSessions: number;
  averageSessionRating: number;
  totalReviews: number;
  thisMonthEarnings: number;
}

export interface DashboardStats {
  totalApplications: number;
  applicationsByStatus: Record<string, number>;
  profileViews: number;
  profileViewsThisMonth: number;
  savedJobs: number;
  responseRate: number;
  interviewsScheduled: number;
}

export interface RecruiterDashboardStats {
  totalJobsPosted: number;
  activeJobs: number;
  totalApplications: number;
  applicationsByStatus: Record<string, number>;
  averageTimeToFill: number;
  shortlistRate: number;
  hireRate: number;
}
