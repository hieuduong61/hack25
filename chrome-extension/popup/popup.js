import { isUserSignedIn, getUserInfo, signIn, signOut } from '../auth/auth.js';
import { sendHtmlToBackend } from '../utils/api.js';

// DOM elements
const loggedOutSection = document.getElementById('logged-out');
const loggedInSection = document.getElementById('logged-in');
const mainSection = document.getElementById('main-section');
const signInBtn = document.getElementById('sign-in-btn');
const signOutBtn = document.getElementById('sign-out-btn');
const readHtmlBtn = document.getElementById('read-html-btn');
const calendarBtn = document.getElementById('calendar-btn');
const statusMessage = document.getElementById('status-message');
const htmlPreview = document.getElementById('html-preview');
const htmlContent = document.getElementById('html-content');
const userAvatar = document.getElementById('user-avatar');
const userName = document.getElementById('user-name');
const userEmail = document.getElementById('user-email');
const optionsLink = document.getElementById('options-link');

// Initialize popup
async function initPopup() {
  const isSignedIn = await isUserSignedIn();

  if (isSignedIn) {
    const userInfo = await getUserInfo();
    showLoggedInState(userInfo);
  } else {
    showLoggedOutState();
  }
}

// Show logged out state
function showLoggedOutState() {
  loggedOutSection.classList.remove('hidden');
  loggedInSection.classList.add('hidden');
  mainSection.classList.add('hidden');
}

// Show logged in state
function showLoggedInState(userInfo) {
  loggedOutSection.classList.add('hidden');
  loggedInSection.classList.remove('hidden');
  mainSection.classList.remove('hidden');

  if (userInfo) {
    userAvatar.src = userInfo.picture || '';
    userName.textContent = userInfo.name || 'User';
    userEmail.textContent = userInfo.email || '';
  }
}

// Sign in handler
signInBtn.addEventListener('click', async () => {
  try {
    updateStatus('Signing in...', '');
    const userInfo = await signIn();
    showLoggedInState(userInfo);
    updateStatus('Successfully signed in!', 'success');
    setTimeout(() => updateStatus('', ''), 2000);
  } catch (error) {
    console.error('Sign in error:', error);
    updateStatus('Failed to sign in. Please try again.', 'error');
  }
});

// Sign out handler
signOutBtn.addEventListener('click', async () => {
  try {
    await signOut();
    showLoggedOutState();
    updateStatus('Successfully signed out!', 'success');
  } catch (error) {
    console.error('Sign out error:', error);
    updateStatus('Failed to sign out.', 'error');
  }
});

// Read HTML button handler
readHtmlBtn.addEventListener('click', async () => {
  try {
    updateStatus('Reading page content...', '');
    htmlPreview.classList.add('hidden');

    // Get active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Execute content script to get HTML
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => document.documentElement.outerHTML
    });

    const html = results[0].result;

    // Show preview
    const preview = html.substring(0, 500) + '...';
    htmlContent.textContent = preview;
    htmlPreview.classList.remove('hidden');

    updateStatus('Sending to backend...', '');

    // Send to backend
    const response = await sendHtmlToBackend({
      url: tab.url,
      title: tab.title,
      html: html,
      timestamp: new Date().toISOString()
    });

    updateStatus('Successfully sent to backend!', 'success');

    // Store in chrome storage for history
    chrome.storage.local.get(['htmlHistory'], (result) => {
      const history = result.htmlHistory || [];
      history.unshift({
        url: tab.url,
        title: tab.title,
        timestamp: new Date().toISOString(),
        id: response.id || Date.now()
      });
      // Keep only last 10 items
      chrome.storage.local.set({ htmlHistory: history.slice(0, 10) });
    });

  } catch (error) {
    console.error('Read HTML error:', error);
    updateStatus('Failed to read or send HTML: ' + error.message, 'error');
  }
});

// Calendar button handler
calendarBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://calendar.google.com' });
});

// Options link handler
optionsLink.addEventListener('click', (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

// Update status message
function updateStatus(message, type = '') {
  statusMessage.textContent = message;
  statusMessage.className = 'status-message ' + type;
}

// Initialize on load
document.addEventListener('DOMContentLoaded', initPopup);

// Listen for auth state changes
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'AUTH_STATE_CHANGED') {
    initPopup();
  }
});
