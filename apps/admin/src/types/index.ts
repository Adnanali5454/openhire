export type UserRole = 'JOB_SEEKER' | 'RECRUITER' | 'CAREER_COUNSELOR' | 'ADMIN'
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'BANNED' | 'INACTIVE'
export type SubscriptionTier = 'FREE' | 'PRO' | 'PREMIUM' | 'BUSINESS' | 'ENTERPRISE'
export type JobStatus = 'ACTIVE' | 'PAUSED' | 'CLOSED'
export type ApplicationStatus = 'APPLIED' | 'REVIEWING' | 'SHORTLISTED' | 'INTERVIEWED' | 'OFFER' | 'REJECTED'
export type BlogStatus = 'DRAFT' | 'PUBLISHED'
export type ReportType = 'USER' | 'JOB' | 'COMPANY' | 'APPLICATION' | 'CONTENT'
export type ReportStatus = 'PENDING' | 'REVIEWING' | 'RESOLVED'
export type ReportAction = 'WARN' | 'SUSPEND' | 'REMOVE' | 'DISMISS'
export type DiscountType = 'PERCENTAGE' | 'FIXED'

export interface AdminUser {
  id: string
  email: string
  name: string
  role: UserRole
  avatar?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  admin: AdminUser
}

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  avatar?: string
  role: UserRole
  status: UserStatus
  subscriptionTier: SubscriptionTier
  registeredAt: string
  lastLogin?: string
}

export interface UserListResponse {
  data: User[]
  pagination: Pagination
}

export interface Job {
  id: string
  title: string
  company: Company
  status: JobStatus
  applicationsCount: number
  views: number
  postedAt: string
}

export interface JobListResponse {
  data: Job[]
  pagination: Pagination
}

export interface Company {
  id: string
  name: string
  logo?: string
  industry: string
  size: string
  verified: boolean
  activeJobs: number
  members: number
  addedAt: string
}

export interface CompanyListResponse {
  data: Company[]
  pagination: Pagination
}

export interface Application {
  id: string
  candidateName: string
  candidateEmail: string
  jobTitle: string
  company: string
  status: ApplicationStatus
  matchScore: number
  appliedAt: string
}

export interface ApplicationListResponse {
  data: Application[]
  pagination: Pagination
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage?: string
  category: string
  tags: string[]
  status: BlogStatus
  views: number
  publishedAt?: string
  createdAt: string
  updatedAt: string
}

export interface BlogListResponse {
  data: BlogPost[]
  pagination: Pagination
}

export interface Course {
  id: string
  title: string
  description: string
  instructor: string
  level: string
  duration: string
  enrollments: number
  rating: number
  price: number
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED'
  createdAt: string
}

export interface CourseListResponse {
  data: Course[]
  pagination: Pagination
}

export interface Subscription {
  id: string
  userId: string
  userName: string
  tier: SubscriptionTier
  price: number
  status: 'ACTIVE' | 'CANCELED'
  startDate: string
  endDate: string
}

export interface SubscriptionListResponse {
  data: Subscription[]
  pagination: Pagination
}

export interface RevenueDataPoint {
  date: string
  revenue: number
}

export interface RevenueMetrics {
  totalRevenue: number
  monthlyRevenue: number
  yearlyRevenue: number
  chartData: RevenueDataPoint[]
  paymentRecords: PaymentRecord[]
}

export interface PaymentRecord {
  id: string
  userId: string
  userName: string
  amount: number
  status: 'SUCCESS' | 'PENDING' | 'FAILED'
  date: string
  method: string
}

export interface DiscountCode {
  id: string
  code: string
  type: DiscountType
  value: number
  maxUses?: number
  usedCount: number
  expiresAt?: string
  isActive: boolean
  createdAt: string
}

export interface DiscountCodeListResponse {
  data: DiscountCode[]
  pagination: Pagination
}

export interface Report {
  id: string
  reportedUser: User
  reportType: ReportType
  reason: string
  status: ReportStatus
  createdAt: string
  resolvedAt?: string
  adminNotes?: string
}

export interface ReportListResponse {
  data: Report[]
  pagination: Pagination
}

export interface CounselorApplication {
  id: string
  name: string
  email: string
  specialization: string
  experience: number
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  appliedAt: string
}

export interface CounselorListResponse {
  data: CounselorApplication[]
  pagination: Pagination
}

export interface AuditLogEntry {
  id: string
  admin: string
  action: string
  entityType: string
  entityId?: string
  description: string
  timestamp: string
}

export interface AuditLogResponse {
  data: AuditLogEntry[]
  pagination: Pagination
}

export interface PlatformSettings {
  id: string
  maintenanceMode: boolean
  maxUploadSize: number
  emailNotificationsEnabled: boolean
  twoFactorRequired: boolean
  sessionTimeout: number
  updatedAt: string
}

export interface AIHealthStatus {
  service: 'DATABASE' | 'REDIS' | 'AI_SERVICE'
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN'
  responseTime: number
  lastChecked: string
}

export interface AITestResponse {
  success: boolean
  responseTime: number
  message: string
}

export interface DashboardMetrics {
  totalUsers: number
  activeJobs: number
  monthlyRevenue: number
  totalApplications: number
  newUsers: number
  activeSubscriptions: number
  openReports: number
  pendingApprovals: number
}

export interface DashboardCharts {
  revenue: RevenueDataPoint[]
  userGrowth: UserGrowthDataPoint[]
  subscriptions: SubscriptionDataPoint[]
}

export interface UserGrowthDataPoint {
  month: string
  job_seeker: number
  recruiter: number
  career_counselor: number
}

export interface SubscriptionDataPoint {
  tier: SubscriptionTier
  count: number
}

export interface Pagination {
  page: number
  pageSize: number
  total: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}
