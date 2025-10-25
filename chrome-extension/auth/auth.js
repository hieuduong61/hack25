// Google OAuth Authentication Module

/**
 * Check if user is currently signed in
 * @returns {Promise<boolean>}
 */
export async function isUserSignedIn() {
  try {
    const result = await chrome.storage.local.get(['authToken', 'userInfo']);
    return !!(result.authToken && result.userInfo);
  } catch (error) {
    console.error('Error checking sign in status:', error);
    return false;
  }
}

/**
 * Get stored user information
 * @returns {Promise<Object|null>}
 */
export async function getUserInfo() {
  try {
    const result = await chrome.storage.local.get('userInfo');
    return result.userInfo || null;
  } catch (error) {
    console.error('Error getting user info:', error);
    return null;
  }
}

/**
 * Get stored auth token
 * @returns {Promise<string|null>}
 */
export async function getAuthToken() {
  try {
    const result = await chrome.storage.local.get('authToken');
    return result.authToken || null;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}

/**
 * Sign in with Google OAuth
 * @returns {Promise<Object>} User information
 */
export async function signIn() {
  try {
    // Request token from background script
    const response = await new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { type: 'GET_AUTH_TOKEN' },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else if (!response.success) {
            reject(new Error(response.error));
          } else {
            resolve(response);
          }
        }
      );
    });

    // Notify about auth state change
    chrome.runtime.sendMessage({ type: 'AUTH_STATE_CHANGED' });

    return response.userInfo;
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  }
}

/**
 * Sign out and revoke token
 * @returns {Promise<void>}
 */
export async function signOut() {
  try {
    const token = await getAuthToken();

    if (token) {
      // Request token revocation from background script
      await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(
          { type: 'REVOKE_AUTH_TOKEN', token },
          (response) => {
            if (chrome.runtime.lastError) {
              reject(chrome.runtime.lastError);
            } else if (!response.success) {
              reject(new Error(response.error));
            } else {
              resolve();
            }
          }
        );
      });
    }

    // Notify about auth state change
    chrome.runtime.sendMessage({ type: 'AUTH_STATE_CHANGED' });

  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
}

/**
 * Make an authenticated request to Google API
 * @param {string} url - API endpoint URL
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Response data
 */
export async function makeAuthenticatedRequest(url, options = {}) {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error('Not authenticated. Please sign in first.');
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 401) {
      // Token expired, try to refresh
      await signOut();
      throw new Error('Authentication expired. Please sign in again.');
    }

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Authenticated request error:', error);
    throw error;
  }
}

/**
 * Validate current token
 * @returns {Promise<boolean>}
 */
export async function validateToken() {
  try {
    const token = await getAuthToken();

    if (!token) {
      return false;
    }

    const response = await fetch(
      `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${token}`
    );

    return response.ok;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
}

/**
 * Get user's Google profile picture
 * @returns {Promise<string|null>}
 */
export async function getUserProfilePicture() {
  try {
    const userInfo = await getUserInfo();
    return userInfo?.picture || null;
  } catch (error) {
    console.error('Error getting profile picture:', error);
    return null;
  }
}

/**
 * Get user's email
 * @returns {Promise<string|null>}
 */
export async function getUserEmail() {
  try {
    const userInfo = await getUserInfo();
    return userInfo?.email || null;
  } catch (error) {
    console.error('Error getting user email:', error);
    return null;
  }
}
