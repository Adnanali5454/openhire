import axios from 'axios';
import prisma from '../config/database';
import env from '../config/env';

interface CalendarEvent {
  summary: string;
  description?: string;
  location?: string;
  startDateTime: string; // ISO 8601
  endDateTime: string;
  attendees?: string[];
  conferenceLink?: string;
}

export class CalendarService {
  private async getValidToken(userId: string): Promise<string | null> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        googleCalendarToken: true,
        googleCalendarTokenExpiry: true,
        googleRefreshToken: true,
        googleAccessToken: true,
      },
    });

    if (!user) return null;

    // Use calendar-specific token if available and not expired
    if (
      user.googleCalendarToken &&
      user.googleCalendarTokenExpiry &&
      user.googleCalendarTokenExpiry > new Date()
    ) {
      return user.googleCalendarToken;
    }

    // Fall back to general Google access token
    if (user.googleAccessToken) {
      return user.googleAccessToken;
    }

    // Refresh using refresh token
    if (user.googleRefreshToken && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
      try {
        const response = await axios.post('https://oauth2.googleapis.com/token', {
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          refresh_token: user.googleRefreshToken,
          grant_type: 'refresh_token',
        });

        const { access_token, expires_in } = response.data;
        const expiry = new Date(Date.now() + expires_in * 1000);

        await prisma.user.update({
          where: { id: userId },
          data: {
            googleCalendarToken: access_token,
            googleCalendarTokenExpiry: expiry,
          },
        });

        return access_token;
      } catch (error) {
        console.error('[Calendar] Token refresh failed:', error);
        return null;
      }
    }

    return null;
  }

  async createEvent(userId: string, event: CalendarEvent): Promise<{ eventId: string; htmlLink: string } | null> {
    const token = await this.getValidToken(userId);
    if (!token) return null;

    try {
      const body: any = {
        summary: event.summary,
        description: event.description,
        location: event.location,
        start: { dateTime: event.startDateTime, timeZone: 'UTC' },
        end: { dateTime: event.endDateTime, timeZone: 'UTC' },
      };

      if (event.attendees?.length) {
        body.attendees = event.attendees.map((email) => ({ email }));
      }

      if (event.conferenceLink) {
        body.conferenceData = {
          entryPoints: [{ entryPointType: 'video', uri: event.conferenceLink }],
        };
      }

      const response = await axios.post(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events',
        body,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { conferenceDataVersion: 1 },
        }
      );

      return { eventId: response.data.id, htmlLink: response.data.htmlLink };
    } catch (error) {
      console.error('[Calendar] Create event failed:', error);
      return null;
    }
  }

  async listUpcomingEvents(userId: string, maxResults = 10): Promise<any[]> {
    const token = await this.getValidToken(userId);
    if (!token) return [];

    try {
      const response = await axios.get(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events',
        {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            timeMin: new Date().toISOString(),
            maxResults,
            singleEvents: true,
            orderBy: 'startTime',
          },
        }
      );
      return response.data.items || [];
    } catch (error) {
      console.error('[Calendar] List events failed:', error);
      return [];
    }
  }

  async deleteEvent(userId: string, eventId: string): Promise<boolean> {
    const token = await this.getValidToken(userId);
    if (!token) return false;

    try {
      await axios.delete(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return true;
    } catch (error) {
      console.error('[Calendar] Delete event failed:', error);
      return false;
    }
  }

  // Connect Google Calendar with calendar-specific OAuth scope
  getCalendarAuthUrl(): string | null {
    if (!env.GOOGLE_CLIENT_ID) return null;

    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri:
        env.GOOGLE_CALENDAR_WEBHOOK_URL ||
        `${env.API_BASE_URL}/api/v1/calendar/callback`,
      response_type: 'code',
      scope: [
        'openid',
        'email',
        'https://www.googleapis.com/auth/calendar.events',
        'https://www.googleapis.com/auth/calendar.readonly',
      ].join(' '),
      access_type: 'offline',
      prompt: 'consent',
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  }

  async exchangeCalendarCode(userId: string, code: string): Promise<boolean> {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return false;

    try {
      const response = await axios.post('https://oauth2.googleapis.com/token', {
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri:
          env.GOOGLE_CALENDAR_WEBHOOK_URL ||
          `${env.API_BASE_URL}/api/v1/calendar/callback`,
        grant_type: 'authorization_code',
      });

      const { access_token, refresh_token, expires_in } = response.data;
      const expiry = new Date(Date.now() + expires_in * 1000);

      await prisma.user.update({
        where: { id: userId },
        data: {
          googleCalendarToken: access_token,
          googleCalendarTokenExpiry: expiry,
          ...(refresh_token ? { googleRefreshToken: refresh_token } : {}),
        },
      });

      return true;
    } catch (error) {
      console.error('[Calendar] Code exchange failed:', error);
      return false;
    }
  }
}

export const calendarService = new CalendarService();
export default calendarService;
