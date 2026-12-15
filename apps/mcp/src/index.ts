#!/usr/bin/env node
/**
 * OpenHire MCP Server
 *
 * Exposes all OpenHire platform features as MCP tools so any
 * MCP-compatible AI client (Claude Desktop, Cursor, etc.) can interact
 * with the platform directly.
 *
 * Set OPENHIRE_API_URL and OPENHIRE_API_KEY in env to connect.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import axios, { AxiosInstance } from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

const API_URL = process.env.OPENHIRE_API_URL || 'http://localhost:3001';
const API_KEY = process.env.OPENHIRE_API_KEY || '';

// ─── API Client ──────────────────────────────────────────────────────────────

const api: AxiosInstance = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    Authorization: `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

async function callApi(method: string, path: string, data?: any): Promise<any> {
  try {
    const response = await api.request({ method, url: path, data });
    return response.data;
  } catch (error: any) {
    const msg = error.response?.data?.message || error.message || 'API error';
    return { error: msg, status: error.response?.status };
  }
}

// ─── Tool Definitions ────────────────────────────────────────────────────────

const tools: Tool[] = [
  // ── Jobs ──────────────────────────────────────────────────────────────────
  {
    name: 'list_jobs',
    description: 'List job postings with optional filters. Returns paginated job listings.',
    inputSchema: {
      type: 'object',
      properties: {
        page: { type: 'number', description: 'Page number (default: 1)' },
        limit: { type: 'number', description: 'Results per page (default: 20)' },
        search: { type: 'string', description: 'Keyword search' },
        location: { type: 'string', description: 'Location filter' },
        jobType: { type: 'string', enum: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'FREELANCE', 'INTERNSHIP'] },
        experienceLevel: { type: 'string', enum: ['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'LEAD', 'EXECUTIVE'] },
        remote: { type: 'boolean', description: 'Remote-only jobs' },
        salaryMin: { type: 'number' },
        salaryMax: { type: 'number' },
      },
    },
  },
  {
    name: 'get_job',
    description: 'Get full details for a specific job posting by ID or slug.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', description: 'Job ID or slug' } },
      required: ['id'],
    },
  },
  {
    name: 'create_job',
    description: 'Create a new job posting (requires RECRUITER role).',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        requirements: { type: 'string' },
        location: { type: 'string' },
        locationType: { type: 'string', enum: ['REMOTE', 'HYBRID', 'ON_SITE'] },
        jobType: { type: 'string', enum: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'FREELANCE', 'INTERNSHIP'] },
        experienceLevel: { type: 'string' },
        salaryMin: { type: 'number' },
        salaryMax: { type: 'number' },
        skills: { type: 'array', items: { type: 'string' } },
        companyId: { type: 'string' },
      },
      required: ['title', 'description', 'companyId'],
    },
  },
  {
    name: 'search_jobs',
    description: 'Full-text search for jobs with AI-powered matching.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        page: { type: 'number' },
        limit: { type: 'number' },
      },
      required: ['query'],
    },
  },

  // ── Applications ──────────────────────────────────────────────────────────
  {
    name: 'apply_to_job',
    description: 'Apply to a job posting (requires JOB_SEEKER role).',
    inputSchema: {
      type: 'object',
      properties: {
        jobId: { type: 'string' },
        resumeId: { type: 'string', description: 'Resume ID to attach' },
        coverLetter: { type: 'string', description: 'Optional cover letter text' },
      },
      required: ['jobId'],
    },
  },
  {
    name: 'list_applications',
    description: 'List applications for the authenticated user (job seeker sees their apps; recruiter sees apps for their jobs).',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', description: 'Filter by application status' },
        page: { type: 'number' },
        limit: { type: 'number' },
      },
    },
  },
  {
    name: 'update_application_status',
    description: 'Update the status of an application (RECRUITER only).',
    inputSchema: {
      type: 'object',
      properties: {
        applicationId: { type: 'string' },
        status: {
          type: 'string',
          enum: ['UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEW_COMPLETED', 'OFFER_EXTENDED', 'HIRED', 'REJECTED'],
        },
        note: { type: 'string', description: 'Optional note about status change' },
      },
      required: ['applicationId', 'status'],
    },
  },

  // ── Profile ────────────────────────────────────────────────────────────────
  {
    name: 'get_profile',
    description: 'Get the authenticated user\'s profile or another user\'s public profile.',
    inputSchema: {
      type: 'object',
      properties: { userId: { type: 'string', description: 'Leave empty for own profile' } },
    },
  },
  {
    name: 'update_profile',
    description: 'Update the authenticated user\'s profile.',
    inputSchema: {
      type: 'object',
      properties: {
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        headline: { type: 'string' },
        summary: { type: 'string' },
        location: { type: 'string' },
        phone: { type: 'string' },
        linkedinUrl: { type: 'string' },
        githubUrl: { type: 'string' },
        portfolioUrl: { type: 'string' },
        isOpenToWork: { type: 'boolean' },
        expectedSalaryMin: { type: 'number' },
        expectedSalaryMax: { type: 'number' },
      },
    },
  },
  {
    name: 'add_work_experience',
    description: 'Add a work experience entry to the authenticated user\'s profile.',
    inputSchema: {
      type: 'object',
      properties: {
        jobTitle: { type: 'string' },
        company: { type: 'string' },
        location: { type: 'string' },
        startDate: { type: 'string', description: 'ISO date string' },
        endDate: { type: 'string', description: 'ISO date string, omit if current' },
        isCurrent: { type: 'boolean' },
        description: { type: 'string' },
      },
      required: ['jobTitle', 'company', 'startDate'],
    },
  },
  {
    name: 'add_education',
    description: 'Add an education entry to the authenticated user\'s profile.',
    inputSchema: {
      type: 'object',
      properties: {
        institution: { type: 'string' },
        degree: { type: 'string' },
        fieldOfStudy: { type: 'string' },
        startDate: { type: 'string' },
        endDate: { type: 'string' },
        isCurrent: { type: 'boolean' },
        gpa: { type: 'number' },
      },
      required: ['institution', 'degree', 'fieldOfStudy', 'startDate'],
    },
  },
  {
    name: 'add_skill',
    description: 'Add a skill to the authenticated user\'s profile.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        proficiencyLevel: { type: 'string', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] },
        yearsOfExperience: { type: 'number' },
      },
      required: ['name'],
    },
  },

  // ── AI Features ────────────────────────────────────────────────────────────
  {
    name: 'optimize_resume',
    description: 'Use AI to optimize a resume against a job description. Returns suggestions, missing keywords, and ATS score.',
    inputSchema: {
      type: 'object',
      properties: {
        resumeId: { type: 'string', description: 'Resume ID to optimize' },
        jobDescription: { type: 'string', description: 'Job description to optimize against' },
      },
      required: ['resumeId', 'jobDescription'],
    },
  },
  {
    name: 'generate_cover_letter',
    description: 'Generate an AI cover letter for a specific job application.',
    inputSchema: {
      type: 'object',
      properties: { jobId: { type: 'string' } },
      required: ['jobId'],
    },
  },
  {
    name: 'get_job_match_score',
    description: 'Get AI-powered job match score between user profile and a job.',
    inputSchema: {
      type: 'object',
      properties: { jobId: { type: 'string' } },
      required: ['jobId'],
    },
  },
  {
    name: 'get_interview_prep',
    description: 'Get AI-generated interview preparation materials for a job.',
    inputSchema: {
      type: 'object',
      properties: { jobId: { type: 'string' } },
      required: ['jobId'],
    },
  },
  {
    name: 'check_ai_health',
    description: 'Check which AI provider is currently active (Ollama/Anthropic/OpenAI).',
    inputSchema: { type: 'object', properties: {} },
  },

  // ── Companies ─────────────────────────────────────────────────────────────
  {
    name: 'list_companies',
    description: 'List companies on the platform.',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string' },
        industry: { type: 'string' },
        page: { type: 'number' },
        limit: { type: 'number' },
      },
    },
  },
  {
    name: 'get_company',
    description: 'Get full details for a company including open jobs.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' } },
      required: ['id'],
    },
  },

  // ── Interviews ────────────────────────────────────────────────────────────
  {
    name: 'list_interviews',
    description: 'List scheduled interviews for the authenticated user.',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string' },
        page: { type: 'number' },
      },
    },
  },
  {
    name: 'schedule_interview',
    description: 'Schedule an interview for an application (RECRUITER only).',
    inputSchema: {
      type: 'object',
      properties: {
        applicationId: { type: 'string' },
        scheduledAt: { type: 'string', description: 'ISO datetime' },
        type: { type: 'string', enum: ['PHONE', 'VIDEO', 'IN_PERSON', 'TECHNICAL', 'PANEL', 'CASE_STUDY'] },
        duration: { type: 'number', description: 'Duration in minutes' },
        meetingLink: { type: 'string' },
        location: { type: 'string' },
        notes: { type: 'string' },
      },
      required: ['applicationId', 'scheduledAt', 'type'],
    },
  },

  // ── Messages ──────────────────────────────────────────────────────────────
  {
    name: 'list_conversations',
    description: 'List all conversations for the authenticated user.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'send_message',
    description: 'Send a message in a conversation.',
    inputSchema: {
      type: 'object',
      properties: {
        conversationId: { type: 'string' },
        content: { type: 'string' },
      },
      required: ['conversationId', 'content'],
    },
  },
  {
    name: 'get_messages',
    description: 'Get messages in a conversation.',
    inputSchema: {
      type: 'object',
      properties: {
        conversationId: { type: 'string' },
        page: { type: 'number' },
      },
      required: ['conversationId'],
    },
  },

  // ── Analytics ─────────────────────────────────────────────────────────────
  {
    name: 'get_analytics',
    description: 'Get analytics/stats for the authenticated user (applications, profile views, etc.).',
    inputSchema: {
      type: 'object',
      properties: {
        period: { type: 'string', enum: ['7d', '30d', '90d', '1y'], description: 'Time period' },
      },
    },
  },

  // ── Counseling ────────────────────────────────────────────────────────────
  {
    name: 'list_counselors',
    description: 'List career counselors available for sessions.',
    inputSchema: {
      type: 'object',
      properties: {
        specialty: { type: 'string' },
        page: { type: 'number' },
      },
    },
  },
  {
    name: 'book_counseling_session',
    description: 'Book a session with a career counselor.',
    inputSchema: {
      type: 'object',
      properties: {
        counselorId: { type: 'string' },
        scheduledAt: { type: 'string', description: 'ISO datetime' },
        duration: { type: 'number', description: 'Duration in minutes' },
        sessionType: { type: 'string' },
        notes: { type: 'string' },
      },
      required: ['counselorId', 'scheduledAt'],
    },
  },

  // ── Notifications ─────────────────────────────────────────────────────────
  {
    name: 'list_notifications',
    description: 'List notifications for the authenticated user.',
    inputSchema: {
      type: 'object',
      properties: {
        unreadOnly: { type: 'boolean' },
        page: { type: 'number' },
      },
    },
  },

  // ── Admin ──────────────────────────────────────────────────────────────────
  {
    name: 'admin_list_users',
    description: 'Admin: List all platform users with filters.',
    inputSchema: {
      type: 'object',
      properties: {
        role: { type: 'string' },
        status: { type: 'string' },
        search: { type: 'string' },
        page: { type: 'number' },
        limit: { type: 'number' },
      },
    },
  },
  {
    name: 'admin_get_stats',
    description: 'Admin: Get platform-wide statistics (users, jobs, revenue, etc.).',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'admin_update_user_status',
    description: 'Admin: Update user status (activate, suspend, ban).',
    inputSchema: {
      type: 'object',
      properties: {
        userId: { type: 'string' },
        status: { type: 'string', enum: ['ACTIVE', 'SUSPENDED', 'BANNED', 'INACTIVE'] },
        reason: { type: 'string' },
      },
      required: ['userId', 'status'],
    },
  },

  // ── Calendar ──────────────────────────────────────────────────────────────
  {
    name: 'list_calendar_events',
    description: 'List upcoming Google Calendar events for the authenticated user.',
    inputSchema: {
      type: 'object',
      properties: { maxResults: { type: 'number', description: 'Max events to return (default: 10)' } },
    },
  },
  {
    name: 'create_calendar_event',
    description: 'Create a Google Calendar event for the authenticated user.',
    inputSchema: {
      type: 'object',
      properties: {
        summary: { type: 'string', description: 'Event title' },
        description: { type: 'string' },
        startDateTime: { type: 'string', description: 'ISO 8601 datetime' },
        endDateTime: { type: 'string', description: 'ISO 8601 datetime' },
        attendees: { type: 'array', items: { type: 'string' }, description: 'Email addresses' },
        meetingLink: { type: 'string' },
      },
      required: ['summary', 'startDateTime', 'endDateTime'],
    },
  },

  // ── LinkedIn ──────────────────────────────────────────────────────────────
  {
    name: 'get_linkedin_connect_url',
    description: 'Get the URL to connect a LinkedIn profile for data import.',
    inputSchema: { type: 'object', properties: {} },
  },

  // ── Health ────────────────────────────────────────────────────────────────
  {
    name: 'health_check',
    description: 'Check the health status of the OpenHire API, database, and AI provider.',
    inputSchema: { type: 'object', properties: {} },
  },
];

// ─── Tool Handler ─────────────────────────────────────────────────────────────

async function handleTool(name: string, args: any): Promise<any> {
  switch (name) {
    // Jobs
    case 'list_jobs':
      return callApi('GET', `/jobs?${new URLSearchParams(args).toString()}`);
    case 'get_job':
      return callApi('GET', `/jobs/${args.id}`);
    case 'create_job':
      return callApi('POST', '/jobs', args);
    case 'search_jobs':
      return callApi('GET', `/search/jobs?q=${encodeURIComponent(args.query)}&page=${args.page || 1}&limit=${args.limit || 20}`);

    // Applications
    case 'apply_to_job':
      return callApi('POST', '/applications', args);
    case 'list_applications':
      return callApi('GET', `/applications?${new URLSearchParams(args).toString()}`);
    case 'update_application_status':
      return callApi('PATCH', `/applications/${args.applicationId}/status`, { status: args.status, note: args.note });

    // Profile
    case 'get_profile':
      return args.userId
        ? callApi('GET', `/profile/${args.userId}`)
        : callApi('GET', '/profile/me');
    case 'update_profile':
      return callApi('PATCH', '/profile/me', args);
    case 'add_work_experience':
      return callApi('POST', '/profile/experience', args);
    case 'add_education':
      return callApi('POST', '/profile/education', args);
    case 'add_skill':
      return callApi('POST', '/profile/skills', args);

    // AI
    case 'optimize_resume':
      return callApi('POST', '/ai/optimize-resume', args);
    case 'generate_cover_letter':
      return callApi('POST', '/ai/cover-letter', args);
    case 'get_job_match_score':
      return callApi('POST', '/ai/job-match', args);
    case 'get_interview_prep':
      return callApi('POST', '/ai/interview-prep', args);
    case 'check_ai_health':
      return callApi('GET', '/ai/health');

    // Companies
    case 'list_companies':
      return callApi('GET', `/companies?${new URLSearchParams(args).toString()}`);
    case 'get_company':
      return callApi('GET', `/companies/${args.id}`);

    // Interviews
    case 'list_interviews':
      return callApi('GET', `/interviews?${new URLSearchParams(args).toString()}`);
    case 'schedule_interview':
      return callApi('POST', '/interviews', args);

    // Messages
    case 'list_conversations':
      return callApi('GET', '/messages/conversations');
    case 'send_message':
      return callApi('POST', `/messages/${args.conversationId}`, { content: args.content });
    case 'get_messages':
      return callApi('GET', `/messages/${args.conversationId}?page=${args.page || 1}`);

    // Analytics
    case 'get_analytics':
      return callApi('GET', `/analytics?period=${args.period || '30d'}`);

    // Counseling
    case 'list_counselors':
      return callApi('GET', `/counseling/counselors?${new URLSearchParams(args).toString()}`);
    case 'book_counseling_session':
      return callApi('POST', '/counseling/sessions', args);

    // Notifications
    case 'list_notifications':
      return callApi('GET', `/notifications?unreadOnly=${args.unreadOnly || false}&page=${args.page || 1}`);

    // Admin
    case 'admin_list_users':
      return callApi('GET', `/admin/users?${new URLSearchParams(args).toString()}`);
    case 'admin_get_stats':
      return callApi('GET', '/admin/stats');
    case 'admin_update_user_status':
      return callApi('PATCH', `/admin/users/${args.userId}/status`, { status: args.status, reason: args.reason });

    // Calendar
    case 'list_calendar_events':
      return callApi('GET', `/calendar/events?maxResults=${args.maxResults || 10}`);
    case 'create_calendar_event':
      return callApi('POST', '/calendar/events', args);

    // LinkedIn
    case 'get_linkedin_connect_url':
      return callApi('GET', '/linkedin/connect');

    // Health
    case 'health_check':
      return callApi('GET', '/health');

    default:
      return { error: `Unknown tool: ${name}` };
  }
}

// ─── MCP Server ───────────────────────────────────────────────────────────────

const server = new Server(
  {
    name: 'openhire',
    version: '1.0.0',
  },
  {
    capabilities: { tools: {} },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  const result = await handleTool(name, args || {});

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
});

// ─── Start ─────────────────────────────────────────────────────────────────

const transport = new StdioServerTransport();
server.connect(transport).then(() => {
  console.error('[OpenHire MCP] Server started. Connecting to:', API_URL);
});
