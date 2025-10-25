// Google Calendar API Integration Module

import { makeAuthenticatedRequest } from '../auth/auth.js';

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

/**
 * Get list of user's calendars
 * @returns {Promise<Array>}
 */
export async function getCalendarList() {
  try {
    const data = await makeAuthenticatedRequest(`${CALENDAR_API_BASE}/users/me/calendarList`);
    return data.items || [];
  } catch (error) {
    console.error('Error getting calendar list:', error);
    throw error;
  }
}

/**
 * Get events from a calendar
 * @param {Object} params - Query parameters
 * @param {string} params.calendarId - Calendar ID (default: 'primary')
 * @param {string} params.timeMin - Start time (ISO format)
 * @param {string} params.timeMax - End time (ISO format)
 * @param {number} params.maxResults - Maximum number of results (default: 10)
 * @returns {Promise<Array>}
 */
export async function getCalendarEvents(params = {}) {
  try {
    const {
      calendarId = 'primary',
      timeMin = new Date().toISOString(),
      timeMax,
      maxResults = 10
    } = params;

    const url = new URL(`${CALENDAR_API_BASE}/calendars/${calendarId}/events`);
    url.searchParams.append('timeMin', timeMin);
    if (timeMax) url.searchParams.append('timeMax', timeMax);
    url.searchParams.append('maxResults', maxResults);
    url.searchParams.append('singleEvents', 'true');
    url.searchParams.append('orderBy', 'startTime');

    const data = await makeAuthenticatedRequest(url.toString());
    return data.items || [];
  } catch (error) {
    console.error('Error getting calendar events:', error);
    throw error;
  }
}

/**
 * Get upcoming events (next 7 days)
 * @param {number} maxResults - Maximum number of results
 * @returns {Promise<Array>}
 */
export async function getUpcomingEvents(maxResults = 10) {
  try {
    const now = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    return await getCalendarEvents({
      timeMin: now.toISOString(),
      timeMax: nextWeek.toISOString(),
      maxResults
    });
  } catch (error) {
    console.error('Error getting upcoming events:', error);
    throw error;
  }
}

/**
 * Create a calendar event
 * @param {Object} event - Event details
 * @param {string} event.summary - Event title
 * @param {string} event.description - Event description
 * @param {Object} event.start - Start time { dateTime, timeZone }
 * @param {Object} event.end - End time { dateTime, timeZone }
 * @param {Array} event.attendees - List of attendees (optional)
 * @param {string} calendarId - Calendar ID (default: 'primary')
 * @returns {Promise<Object>}
 */
export async function createCalendarEvent(event, calendarId = 'primary') {
  try {
    const data = await makeAuthenticatedRequest(
      `${CALENDAR_API_BASE}/calendars/${calendarId}/events`,
      {
        method: 'POST',
        body: JSON.stringify(event)
      }
    );
    return data;
  } catch (error) {
    console.error('Error creating calendar event:', error);
    throw error;
  }
}

/**
 * Update a calendar event
 * @param {string} eventId - Event ID
 * @param {Object} event - Updated event details
 * @param {string} calendarId - Calendar ID (default: 'primary')
 * @returns {Promise<Object>}
 */
export async function updateCalendarEvent(eventId, event, calendarId = 'primary') {
  try {
    const data = await makeAuthenticatedRequest(
      `${CALENDAR_API_BASE}/calendars/${calendarId}/events/${eventId}`,
      {
        method: 'PUT',
        body: JSON.stringify(event)
      }
    );
    return data;
  } catch (error) {
    console.error('Error updating calendar event:', error);
    throw error;
  }
}

/**
 * Delete a calendar event
 * @param {string} eventId - Event ID
 * @param {string} calendarId - Calendar ID (default: 'primary')
 * @returns {Promise<void>}
 */
export async function deleteCalendarEvent(eventId, calendarId = 'primary') {
  try {
    await makeAuthenticatedRequest(
      `${CALENDAR_API_BASE}/calendars/${calendarId}/events/${eventId}`,
      {
        method: 'DELETE'
      }
    );
  } catch (error) {
    console.error('Error deleting calendar event:', error);
    throw error;
  }
}

/**
 * Get a specific event by ID
 * @param {string} eventId - Event ID
 * @param {string} calendarId - Calendar ID (default: 'primary')
 * @returns {Promise<Object>}
 */
export async function getCalendarEvent(eventId, calendarId = 'primary') {
  try {
    const data = await makeAuthenticatedRequest(
      `${CALENDAR_API_BASE}/calendars/${calendarId}/events/${eventId}`
    );
    return data;
  } catch (error) {
    console.error('Error getting calendar event:', error);
    throw error;
  }
}

/**
 * Create quick event using natural language
 * @param {string} text - Quick add text (e.g., "Appointment at Somewhere on June 3rd 10am-10:25am")
 * @param {string} calendarId - Calendar ID (default: 'primary')
 * @returns {Promise<Object>}
 */
export async function quickAddEvent(text, calendarId = 'primary') {
  try {
    const url = new URL(`${CALENDAR_API_BASE}/calendars/${calendarId}/events/quickAdd`);
    url.searchParams.append('text', text);

    const data = await makeAuthenticatedRequest(url.toString(), {
      method: 'POST'
    });
    return data;
  } catch (error) {
    console.error('Error quick adding event:', error);
    throw error;
  }
}

/**
 * Search for events
 * @param {string} query - Search query
 * @param {string} calendarId - Calendar ID (default: 'primary')
 * @returns {Promise<Array>}
 */
export async function searchEvents(query, calendarId = 'primary') {
  try {
    const url = new URL(`${CALENDAR_API_BASE}/calendars/${calendarId}/events`);
    url.searchParams.append('q', query);

    const data = await makeAuthenticatedRequest(url.toString());
    return data.items || [];
  } catch (error) {
    console.error('Error searching events:', error);
    throw error;
  }
}

/**
 * Get free/busy information
 * @param {Object} params - Query parameters
 * @param {string} params.timeMin - Start time (ISO format)
 * @param {string} params.timeMax - End time (ISO format)
 * @param {Array<string>} params.items - Calendar IDs to check
 * @returns {Promise<Object>}
 */
export async function getFreeBusy(params) {
  try {
    const data = await makeAuthenticatedRequest(
      `${CALENDAR_API_BASE}/freeBusy`,
      {
        method: 'POST',
        body: JSON.stringify(params)
      }
    );
    return data;
  } catch (error) {
    console.error('Error getting free/busy:', error);
    throw error;
  }
}

/**
 * Format event for display
 * @param {Object} event - Calendar event
 * @returns {Object}
 */
export function formatEvent(event) {
  return {
    id: event.id,
    title: event.summary || 'No Title',
    description: event.description || '',
    start: event.start?.dateTime || event.start?.date,
    end: event.end?.dateTime || event.end?.date,
    location: event.location || '',
    attendees: event.attendees?.map(a => a.email) || [],
    htmlLink: event.htmlLink,
    created: event.created,
    updated: event.updated
  };
}

/**
 * Create event from HTML page data
 * @param {Object} pageData - HTML page data
 * @returns {Object} Event object
 */
export function createEventFromPage(pageData) {
  const { title, url, timestamp } = pageData;
  const startTime = new Date(timestamp);
  const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour later

  return {
    summary: `Review: ${title}`,
    description: `Page URL: ${url}\n\nCaptured on: ${new Date(timestamp).toLocaleString()}`,
    start: {
      dateTime: startTime.toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    },
    end: {
      dateTime: endTime.toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 24 * 60 },
        { method: 'popup', minutes: 10 }
      ]
    }
  };
}
