// Content script for reading HTML from web pages

console.log('HTML Reader content script loaded');

// Listen for messages from popup or background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Content script received message:', message);

  switch (message.type) {
    case 'READ_HTML':
      readAndSendHtml();
      break;

    case 'GET_PAGE_HTML':
      sendResponse({ html: getPageHtml() });
      break;

    case 'SETTINGS_CHANGED':
      console.log('Settings changed:', message.settings);
      break;

    case 'HTML_SENT_SUCCESS':
      showNotification('HTML successfully sent to backend', 'success');
      break;

    case 'HTML_SENT_ERROR':
      showNotification('Error sending HTML: ' + message.error, 'error');
      break;

    default:
      console.log('Unknown message type:', message.type);
  }
});

// Get HTML content from the page
function getPageHtml() {
  // Get settings to determine what to include
  chrome.storage.sync.get('settings', (result) => {
    const settings = result.settings || {};
    let html = document.documentElement.outerHTML;

    // Optionally remove scripts and styles
    if (!settings.includeScripts || !settings.includeStyles) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');

      if (!settings.includeScripts) {
        doc.querySelectorAll('script').forEach(script => script.remove());
      }

      if (!settings.includeStyles) {
        doc.querySelectorAll('style').forEach(style => style.remove());
        doc.querySelectorAll('link[rel="stylesheet"]').forEach(link => link.remove());
      }

      html = doc.documentElement.outerHTML;
    }

    return html;
  });

  return document.documentElement.outerHTML;
}

// Read HTML and send to background
async function readAndSendHtml() {
  try {
    const result = await chrome.storage.sync.get('settings');
    const settings = result.settings || {};

    let htmlContent = document.documentElement.outerHTML;

    // Process HTML based on settings
    if (!settings.includeScripts || !settings.includeStyles) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');

      if (!settings.includeScripts) {
        doc.querySelectorAll('script').forEach(script => script.remove());
      }

      if (!settings.includeStyles) {
        doc.querySelectorAll('style').forEach(style => style.remove());
        doc.querySelectorAll('link[rel="stylesheet"]').forEach(link => link.remove());
      }

      htmlContent = doc.documentElement.outerHTML;
    }

    // Prepare data
    const data = {
      url: window.location.href,
      title: document.title,
      html: htmlContent,
      timestamp: new Date().toISOString(),
      metadata: {
        description: getMetaContent('description'),
        keywords: getMetaContent('keywords'),
        author: getMetaContent('author'),
        viewport: getMetaContent('viewport'),
        ogTitle: getMetaContent('og:title'),
        ogDescription: getMetaContent('og:description'),
        ogImage: getMetaContent('og:image')
      }
    };

    // Send to background script
    chrome.runtime.sendMessage({
      type: 'HTML_CONTENT_READY',
      data: data
    });

    showNotification('Reading page content...', 'info');

  } catch (error) {
    console.error('Error reading HTML:', error);
    showNotification('Error reading page content', 'error');
  }
}

// Get meta tag content
function getMetaContent(name) {
  const meta = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
  return meta ? meta.getAttribute('content') : null;
}

// Show notification to user
function showNotification(message, type = 'info') {
  // Remove existing notification if any
  const existing = document.getElementById('html-reader-notification');
  if (existing) {
    existing.remove();
  }

  // Create notification element
  const notification = document.createElement('div');
  notification.id = 'html-reader-notification';
  notification.textContent = message;

  // Style the notification
  Object.assign(notification.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '16px 24px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    zIndex: '999999',
    fontSize: '14px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontWeight: '500',
    maxWidth: '300px',
    animation: 'slideInRight 0.3s ease',
    transition: 'opacity 0.3s ease'
  });

  // Set color based on type
  const colors = {
    success: { bg: '#10b981', text: '#ffffff' },
    error: { bg: '#ef4444', text: '#ffffff' },
    info: { bg: '#3b82f6', text: '#ffffff' }
  };

  notification.style.backgroundColor = colors[type].bg;
  notification.style.color = colors[type].text;

  // Add animation keyframes
  if (!document.getElementById('html-reader-animation-styles')) {
    const style = document.createElement('style');
    style.id = 'html-reader-animation-styles';
    style.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // Add to page
  document.body.appendChild(notification);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

// Listen for keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl+Shift+H to read HTML
  if (e.ctrlKey && e.shiftKey && e.key === 'H') {
    e.preventDefault();
    readAndSendHtml();
  }
});

// Add visual indicator that extension is active (optional)
console.log('%cHTML Reader Extension Active', 'color: #667eea; font-weight: bold; font-size: 14px;');
