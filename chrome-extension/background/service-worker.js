// Service Worker for HTML Reader Extension

// Install event
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Extension installed');
    // Set default settings
    chrome.storage.sync.set({
      settings: {
        backendUrl: 'http://localhost:5000',
        includeScripts: false,
        includeStyles: false,
        autoSend: true,
        calendarEnabled: true,
        calendarName: 'primary'
      }
    });

    // Open options page on first install
    chrome.runtime.openOptionsPage();
  } else if (details.reason === 'update') {
    console.log('Extension updated');
  }
});

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message);

  switch (message.type) {
    case 'GET_AUTH_TOKEN':
      handleGetAuthToken(sendResponse);
      return true; // Will respond asynchronously

    case 'REVOKE_AUTH_TOKEN':
      handleRevokeAuthToken(message.token, sendResponse);
      return true; // Will respond asynchronously

    case 'SETTINGS_UPDATED':
      console.log('Settings updated:', message.settings);
      // Notify all tabs about settings change
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
          chrome.tabs.sendMessage(tab.id, {
            type: 'SETTINGS_CHANGED',
            settings: message.settings
          }).catch(() => {
            // Ignore errors for tabs that don't have content script
          });
        });
      });
      break;

    case 'HTML_CONTENT_READY':
      handleHtmlContent(message.data, sender);
      break;

    case 'GET_CALENDAR_EVENTS':
      handleGetCalendarEvents(message.params, sendResponse);
      return true; // Will respond asynchronously

    case 'CREATE_CALENDAR_EVENT':
      handleCreateCalendarEvent(message.event, sendResponse);
      return true; // Will respond asynchronously

    default:
      console.log('Unknown message type:', message.type);
  }
});

// Get authentication token using Chrome Identity API
async function handleGetAuthToken(sendResponse) {
  try {
    const token = await new Promise((resolve, reject) => {
      chrome.identity.getAuthToken({ interactive: true }, (token) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(token);
        }
      });
    });

    // Get user info
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const userInfo = await userInfoResponse.json();

    // Store token and user info
    await chrome.storage.local.set({
      authToken: token,
      userInfo: userInfo
    });

    sendResponse({ success: true, token, userInfo });
  } catch (error) {
    console.error('Error getting auth token:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Revoke authentication token
async function handleRevokeAuthToken(token, sendResponse) {
  try {
    // Revoke token from Google
    await fetch(`https://accounts.google.com/o/oauth2/revoke?token=${token}`);

    // Remove cached token
    await new Promise((resolve) => {
      chrome.identity.removeCachedAuthToken({ token }, resolve);
    });

    // Clear storage
    await chrome.storage.local.remove(['authToken', 'userInfo']);

    sendResponse({ success: true });
  } catch (error) {
    console.error('Error revoking token:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Handle HTML content received from content script
async function handleHtmlContent(data, sender) {
  console.log('Received HTML content from tab:', sender.tab.id);

  // Get settings
  const result = await chrome.storage.sync.get('settings');
  const settings = result.settings;

  if (settings && settings.autoSend) {
    // Send to backend automatically
    try {
      const response = await sendToBackend(data, settings.backendUrl);
      console.log('HTML sent to backend:', response);

      // Notify content script of success
      chrome.tabs.sendMessage(sender.tab.id, {
        type: 'HTML_SENT_SUCCESS',
        response
      });
    } catch (error) {
      console.error('Error sending to backend:', error);
      chrome.tabs.sendMessage(sender.tab.id, {
        type: 'HTML_SENT_ERROR',
        error: error.message
      });
    }
  }
}

// Send data to Flask backend
async function sendToBackend(data, backendUrl) {
  const response = await fetch(`${backendUrl}/api/html`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    throw new Error(`Backend error: ${response.status} ${response.statusText}`);
  }

  return await response.json();
}

// Get calendar events
async function handleGetCalendarEvents(params, sendResponse) {
  try {
    const result = await chrome.storage.local.get('authToken');
    const token = result.authToken;

    if (!token) {
      throw new Error('Not authenticated');
    }

    const { timeMin, timeMax, maxResults = 10 } = params;
    const url = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
    url.searchParams.append('timeMin', timeMin || new Date().toISOString());
    if (timeMax) url.searchParams.append('timeMax', timeMax);
    url.searchParams.append('maxResults', maxResults);
    url.searchParams.append('singleEvents', 'true');
    url.searchParams.append('orderBy', 'startTime');

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();
    sendResponse({ success: true, events: data.items });
  } catch (error) {
    console.error('Error getting calendar events:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Create calendar event
async function handleCreateCalendarEvent(event, sendResponse) {
  try {
    const result = await chrome.storage.local.get('authToken');
    const token = result.authToken;

    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(event)
    });

    const data = await response.json();
    sendResponse({ success: true, event: data });
  } catch (error) {
    console.error('Error creating calendar event:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Context menu for reading HTML
chrome.contextMenus.create({
  id: 'read-html',
  title: 'Read and Send HTML to Backend',
  contexts: ['page']
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'read-html') {
    chrome.tabs.sendMessage(tab.id, { type: 'READ_HTML' });
  }
});

// Keep service worker alive
chrome.alarms.create('keep-alive', { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'keep-alive') {
    console.log('Service worker kept alive');
  }
});

console.log('Background service worker loaded');
