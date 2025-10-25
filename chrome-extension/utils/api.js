// API utilities for communicating with Flask backend

/**
 * Get backend URL from settings
 * @returns {Promise<string>}
 */
async function getBackendUrl() {
  try {
    const result = await chrome.storage.sync.get('settings');
    return result.settings?.backendUrl || 'http://localhost:5000';
  } catch (error) {
    console.error('Error getting backend URL:', error);
    return 'http://localhost:5000';
  }
}

/**
 * Send HTML content to backend
 * @param {Object} data - HTML data to send
 * @param {string} data.url - Page URL
 * @param {string} data.title - Page title
 * @param {string} data.html - HTML content
 * @param {string} data.timestamp - Timestamp
 * @returns {Promise<Object>}
 */
export async function sendHtmlToBackend(data) {
  try {
    const backendUrl = await getBackendUrl();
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
  } catch (error) {
    console.error('Error sending HTML to backend:', error);
    throw error;
  }
}

/**
 * Get HTML history from backend
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Number of items to retrieve
 * @param {number} params.offset - Offset for pagination
 * @returns {Promise<Array>}
 */
export async function getHtmlHistory(params = {}) {
  try {
    const backendUrl = await getBackendUrl();
    const { limit = 10, offset = 0 } = params;

    const url = new URL(`${backendUrl}/api/html/history`);
    url.searchParams.append('limit', limit);
    url.searchParams.append('offset', offset);

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error getting HTML history:', error);
    throw error;
  }
}

/**
 * Get specific HTML entry by ID
 * @param {string} id - Entry ID
 * @returns {Promise<Object>}
 */
export async function getHtmlById(id) {
  try {
    const backendUrl = await getBackendUrl();
    const response = await fetch(`${backendUrl}/api/html/${id}`);

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error getting HTML by ID:', error);
    throw error;
  }
}

/**
 * Delete HTML entry by ID
 * @param {string} id - Entry ID
 * @returns {Promise<Object>}
 */
export async function deleteHtmlById(id) {
  try {
    const backendUrl = await getBackendUrl();
    const response = await fetch(`${backendUrl}/api/html/${id}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error deleting HTML by ID:', error);
    throw error;
  }
}

/**
 * Search HTML entries
 * @param {string} query - Search query
 * @returns {Promise<Array>}
 */
export async function searchHtml(query) {
  try {
    const backendUrl = await getBackendUrl();
    const url = new URL(`${backendUrl}/api/html/search`);
    url.searchParams.append('q', query);

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error searching HTML:', error);
    throw error;
  }
}

/**
 * Test backend connection
 * @returns {Promise<boolean>}
 */
export async function testBackendConnection() {
  try {
    const backendUrl = await getBackendUrl();
    const response = await fetch(`${backendUrl}/api/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000) // 5 second timeout
    });

    return response.ok;
  } catch (error) {
    console.error('Backend connection test failed:', error);
    return false;
  }
}

/**
 * Get backend status
 * @returns {Promise<Object>}
 */
export async function getBackendStatus() {
  try {
    const backendUrl = await getBackendUrl();
    const response = await fetch(`${backendUrl}/api/status`);

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error getting backend status:', error);
    throw error;
  }
}

/**
 * Upload file to backend
 * @param {File} file - File to upload
 * @returns {Promise<Object>}
 */
export async function uploadFile(file) {
  try {
    const backendUrl = await getBackendUrl();
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${backendUrl}/api/upload`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
}

/**
 * Make generic API request to backend
 * @param {string} endpoint - API endpoint (without base URL)
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>}
 */
export async function apiRequest(endpoint, options = {}) {
  try {
    const backendUrl = await getBackendUrl();
    const url = `${backendUrl}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}
