// User & Auth
export enum Role {
  JOB_SEEKER = 'JOB_SEEKER',
  RECRUITER = 'RECRUITER',
  ADMIN = 'ADMIN',
  CAREER_COUNSELOR = 'CAREER_COUNSELOR',
  MENTOR = 'MENTOR',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  BANNED = 'BANNED',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
}

/** @deprecated Use Role instead */
export const UserRole = Role;
export type UserRole = Role;

export enum SubscriptionTier {
  FREE = 'FREE',
  PREMIUM = 'PREMIUM',
  ENTERPRISE = 'ENTERPRISE',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  avatar?: string;
  bio?: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  subscription?: Subscription;
  profile?: UserProfile;
}

export interface Subscription {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  status: 'active' | 'canceled' | 'expired';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  canceledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  headline?: string;
  bio?: string;
  location?: string;
  phone?: string;
  website?: string;
  linkedin?: string;
  github?: string;
  experience?: Experience[];
  education?: Education[];
  skills?: string[];
  certifications?: Certification[];
  languages?: Language[];
  preferences?: UserPreferences;
  profileStrength: number;
  createdAt: string;
  updatedAt: string;
}

export interface Experience {
  id: string;
  profileId: string;
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Education {
  id: string;
  profileId: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Certification {
  id: string;
  profileId: string;
  name: string;
  issuer: string;
  issueDate: string;
  expirationDate?: string;
  credentialUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Language {
  id: string;
  profileId: string;
  language: string;
  proficiency: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'FLUENT' | 'NATIVE';
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  id: string;
  profileId: string;
  jobTypes: JobType[];
  experienceLevels: ExperienceLevel[];
  industries: string[];
  locationTypes: LocationType[];
  salaryMin?: number;
  salaryMax?: number;
  remote: boolean;
  createdAt: string;
  updatedAt: string;
}

// Jobs
export enum JobType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  CONTRACT = 'CONTRACT',
  TEMPORARY = 'TEMPORARY',
  INTERNSHIP = 'INTERNSHIP',
}

export enum ExperienceLevel {
  ENTRY = 'ENTRY',
  MID = 'MID',
  SENIOR = 'SENIOR',
  LEAD = 'LEAD',
  EXECUTIVE = 'EXECUTIVE',
}

export enum LocationType {
  ON_SITE = 'ON_SITE',
  REMOTE = 'REMOTE',
  HYBRID = 'HYBRID',
}

export enum JobStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  PAUSED = 'PAUSED',
  CLOSED = 'CLOSED',
  EXPIRED = 'EXPIRED',
}

export interface Job {
  id: string;
  companyId: string;
  title: string;
  slug: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  benefits: string[];
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  locationType: LocationType;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  skills: string[];
  industry?: string;
  postedAt: string;
  expiresAt?: string;
  status: JobStatus;
  viewCount: number;
  applicationCount: number;
  company?: Company;
  recruiter?: User;
  screeningQuestions?: ScreeningQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface ScreeningQuestion {
  id: string;
  jobId: string;
  question: string;
  type: 'TEXT' | 'MULTIPLE_CHOICE' | 'FILE_UPLOAD';
  required: boolean;
  options?: string[];
  order: number;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  banner?: string;
  website?: string;
  description?: string;
  industry?: string;
  size?: string;
  founded?: number;
  location?: string;
  linkedin?: string;
  twitter?: string;
  culture?: string;
  benefits?: string[];
  jobCount: number;
  reviewCount: number;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

// Applications
export enum ApplicationStatus {
  APPLIED = 'APPLIED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  SHORTLISTED = 'SHORTLISTED',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  INTERVIEW_COMPLETED = 'INTERVIEW_COMPLETED',
  ASSESSMENT = 'ASSESSMENT',
  OFFER_EXTENDED = 'OFFER_EXTENDED',
  OFFER_ACCEPTED = 'OFFER_ACCEPTED',
  OFFER_DECLINED = 'OFFER_DECLINED',
  HIRED = 'HIRED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
}

export interface Application {
  id: string;
  jobId: string;
  jobSeekerId: string;
  status: ApplicationStatus;
  coverLetter?: string;
  resumeId?: string;
  screeningAnswers?: ScreeningAnswer[];
  notes?: string;
  rejectionReason?: string;
  appliedAt: string;
  updatedAt: string;
  job?: Job;
  jobSeeker?: User;
  resume?: Resume;
  interviews?: Interview[];
}

export interface ScreeningAnswer {
  id: string;
  applicationId: string;
  questionId: string;
  answer: string;
  fileUrl?: string;
}

// Resume
export interface Resume {
  id: string;
  jobSeekerId: string;
  title: string;
  template: 'MODERN' | 'CLASSIC' | 'MINIMAL';
  content: ResumeContent;
  fileUrl?: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeContent {
  contact: {
    name: string;
    email: string;
    phone?: string;
    location?: string;
    website?: string;
  };
  summary?: string;
  experience: Array<{
    title: string;
    company: string;
    location?: string;
    startDate: string;
    endDate?: string;
    isCurrent: boolean;
    description?: string;
  }>;
  education: Array<{
    school: string;
    degree: string;
    fieldOfStudy: string;
    startDate: string;
    endDate?: string;
  }>;
  skills: string[];
  certifications: Array<{
    name: string;
    issuer: string;
    date: string;
  }>;
}

// Interviews
export enum InterviewType {
  PHONE = 'PHONE',
  VIDEO = 'VIDEO',
  IN_PERSON = 'IN_PERSON',
  PANEL = 'PANEL',
  TECHNICAL = 'TECHNICAL',
  BEHAVIORAL = 'BEHAVIORAL',
  CASE_STUDY = 'CASE_STUDY',
}

export enum InterviewStatus {
  SCHEDULED = 'SCHEDULED',
  CONFIRMED = 'CONFIRMED',
  RESCHEDULED = 'RESCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
  PENDING_FEEDBACK = 'PENDING_FEEDBACK',
}

export interface Interview {
  id: string;
  applicationId: string;
  jobId: string;
  jobSeekerId: string;
  interviewerId?: string;
  type: InterviewType;
  status: InterviewStatus;
  scheduledAt: string;
  duration: number;
  location?: string;
  meetingLink?: string;
  notes?: string;
  feedback?: InterviewFeedback;
  createdAt: string;
  updatedAt: string;
  application?: Application;
  jobSeeker?: User;
  interviewer?: User;
}

export interface InterviewFeedback {
  id: string;
  interviewId: string;
  interviewerId: string;
  rating: number;
  comments: string;
  recommendedDecision: 'PASS' | 'FAIL' | 'MAYBE';
  createdAt: string;
  updatedAt: string;
}

// Offers
export enum OfferStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  VIEWED = 'VIEWED',
  NEGOTIATING = 'NEGOTIATING',
  COUNTER_OFFERED = 'COUNTER_OFFERED',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  WITHDRAWN = 'WITHDRAWN',
  EXPIRED = 'EXPIRED',
}

export interface Offer {
  id: string;
  applicationId: string;
  jobSeekerId: string;
  jobId: string;
  salary: number;
  currency: string;
  startDate: string;
  benefits: string[];
  status: OfferStatus;
  expiresAt: string;
  acceptedAt?: string;
  rejectedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Messages
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  attachments?: string[];
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
  sender?: User;
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage?: Message;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

// Notifications
export enum NotificationType {
  APPLICATION_RECEIVED = 'APPLICATION_RECEIVED',
  APPLICATION_STATUS_CHANGED = 'APPLICATION_STATUS_CHANGED',
  INTERVIEW_REMINDER = 'INTERVIEW_REMINDER',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  OFFER_RECEIVED = 'OFFER_RECEIVED',
  OFFER_ACCEPTED = 'OFFER_ACCEPTED',
  OFFER_DECLINED = 'OFFER_DECLINED',
  MESSAGE_RECEIVED = 'MESSAGE_RECEIVED',
  PROFILE_VIEWED = 'PROFILE_VIEWED',
  JOB_MATCH = 'JOB_MATCH',
  SESSION_BOOKED = 'SESSION_BOOKED',
  SESSION_REMINDER = 'SESSION_REMINDER',
  PAYMENT_SUCCESS = 'PAYMENT_SUCCESS',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  SUBSCRIPTION_RENEWED = 'SUBSCRIPTION_RENEWED',
  SUBSCRIPTION_CANCELLED = 'SUBSCRIPTION_CANCELLED',
  REVIEW_RECEIVED = 'REVIEW_RECEIVED',
  SYSTEM_ALERT = 'SYSTEM_ALERT',
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

// Career Counseling
export interface CounselorProfile {
  id: string;
  userId: string;
  specialties: string[];
  bio: string;
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  availability: CounselorAvailability[];
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
  user?: User;
}

export interface CounselorAvailability {
  id: string;
  counselorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface CounselingSession {
  id: string;
  jobSeekerId: string;
  counselorId: string;
  scheduledAt: string;
  duration: number;
  type: 'CAREER_PLANNING' | 'INTERVIEW_PREP' | 'RESUME_REVIEW' | 'GENERAL';
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  meetingLink?: string;
  createdAt: string;
  updatedAt: string;
}

// Auth Response
export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

// API Error
export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
