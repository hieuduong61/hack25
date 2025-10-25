// Default settings
const DEFAULT_SETTINGS = {
  backendUrl: 'http://localhost:5000',
  includeScripts: false,
  includeStyles: false,
  autoSend: true,
  calendarEnabled: true,
  calendarName: 'primary'
};

// DOM elements
const backendUrlInput = document.getElementById('backend-url');
const includeScriptsCheckbox = document.getElementById('include-scripts');
const includeStylesCheckbox = document.getElementById('include-styles');
const autoSendCheckbox = document.getElementById('auto-send');
const calendarEnabledCheckbox = document.getElementById('calendar-enabled');
const calendarNameSelect = document.getElementById('calendar-name');
const saveBtn = document.getElementById('save-btn');
const resetBtn = document.getElementById('reset-btn');
const statusDiv = document.getElementById('status');

// Load settings on page load
document.addEventListener('DOMContentLoaded', loadSettings);

// Load settings from storage
async function loadSettings() {
  try {
    const result = await chrome.storage.sync.get('settings');
    const settings = result.settings || DEFAULT_SETTINGS;

    backendUrlInput.value = settings.backendUrl;
    includeScriptsCheckbox.checked = settings.includeScripts;
    includeStylesCheckbox.checked = settings.includeStyles;
    autoSendCheckbox.checked = settings.autoSend;
    calendarEnabledCheckbox.checked = settings.calendarEnabled;
    calendarNameSelect.value = settings.calendarName;

    // Load available calendars if calendar is enabled
    if (settings.calendarEnabled) {
      await loadCalendarList();
    }
  } catch (error) {
    console.error('Error loading settings:', error);
    showStatus('Error loading settings', 'error');
  }
}

// Load user's calendar list
async function loadCalendarList() {
  try {
    // This would be called from the calendar.js module
    // For now, we'll just use the primary calendar
    // In a full implementation, you would fetch the calendar list from Google Calendar API
  } catch (error) {
    console.error('Error loading calendar list:', error);
  }
}

// Save settings
saveBtn.addEventListener('click', async () => {
  try {
    const settings = {
      backendUrl: backendUrlInput.value.trim(),
      includeScripts: includeScriptsCheckbox.checked,
      includeStyles: includeStylesCheckbox.checked,
      autoSend: autoSendCheckbox.checked,
      calendarEnabled: calendarEnabledCheckbox.checked,
      calendarName: calendarNameSelect.value
    };

    // Validate backend URL
    if (!settings.backendUrl) {
      showStatus('Please enter a valid backend URL', 'error');
      return;
    }

    try {
      new URL(settings.backendUrl);
    } catch (error) {
      showStatus('Please enter a valid URL format', 'error');
      return;
    }

    await chrome.storage.sync.set({ settings });
    showStatus('Settings saved successfully!', 'success');

    // Notify background script
    chrome.runtime.sendMessage({
      type: 'SETTINGS_UPDATED',
      settings
    });

    // Auto-hide success message after 3 seconds
    setTimeout(() => {
      statusDiv.classList.add('hidden');
    }, 3000);

  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus('Error saving settings. Please try again.', 'error');
  }
});

// Reset to defaults
resetBtn.addEventListener('click', async () => {
  if (confirm('Are you sure you want to reset all settings to defaults?')) {
    try {
      await chrome.storage.sync.set({ settings: DEFAULT_SETTINGS });
      await loadSettings();
      showStatus('Settings reset to defaults', 'success');

      setTimeout(() => {
        statusDiv.classList.add('hidden');
      }, 3000);
    } catch (error) {
      console.error('Error resetting settings:', error);
      showStatus('Error resetting settings', 'error');
    }
  }
});

// Show status message
function showStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;
}

// Calendar enabled checkbox handler
calendarEnabledCheckbox.addEventListener('change', async (e) => {
  if (e.target.checked) {
    await loadCalendarList();
  }
});
