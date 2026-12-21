// API client utility for unified backend requests

export const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

// Fired when the server rejects the session (expired/invalid token).
export const UNAUTHORIZED_EVENT = 'collabsphere:unauthorized';

export const getAuthToken = () => {
  try {
    return localStorage.getItem('collabsphere_token');
  } catch {
    return null;
  }
};

export const setAuthToken = (token) => {
  try {
    if (token) {
      localStorage.setItem('collabsphere_token', token);
    } else {
      localStorage.removeItem('collabsphere_token');
    }
  } catch {
    // Storage can be unavailable (private mode / blocked cookies). Ignore.
  }
};

// Uploaded files are served under /uploads on the API server. For cross-origin
// API deployments, resolve relative server paths against the API origin so
// `/uploads/...` keeps working.
export const resolveAssetUrl = (url) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('blob:') || url.startsWith('data:')) {
    return url;
  }
  if (/^https?:\/\//i.test(API_BASE)) {
    try {
      const origin = new URL(API_BASE, window.location.origin).origin;
      return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
    } catch {
      return url;
    }
  }
  return url;
};

const buildUrl = (endpoint) => {
  if (/^https?:\/\//i.test(endpoint)) return endpoint;
  return endpoint.startsWith('/') ? `${API_BASE}${endpoint}` : `${API_BASE}/${endpoint}`;
};

const getErrorMessage = async (response) => {
  try {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (data?.message) return data.message;
    }
  } catch {
    // Ignore body parsing failures and fall back to the status text.
  }
  return response.statusText || 'Request failed';
};

export async function request(endpoint, options = {}) {
  const url = buildUrl(endpoint);

  const headers = { ...options.headers };
  const token = getAuthToken();

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If body is NOT FormData, set JSON Content-Type
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  // Prevent requests from hanging forever. Callers can pass their own signal.
  const signal =
    options.signal ||
    (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? AbortSignal.timeout(30000)
      : undefined);

  const config = {
    ...options,
    headers,
    credentials: 'include', // Support cookies if set
    signal,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (err) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      const timeoutError = new Error('The request timed out. Please check your connection and try again.');
      timeoutError.code = 'TIMEOUT';
      throw timeoutError;
    }
    const networkError = new Error('Unable to reach the server. Please check your connection and try again.');
    networkError.code = 'NETWORK_ERROR';
    throw networkError;
  }

  let data;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    // A 401 on any authenticated endpoint means the stored session is dead.
    // Login/register 401s are ordinary credential errors and must not log anyone out.
    if (response.status === 401 && !['/auth/login', '/auth/register'].includes(endpoint)) {
      setAuthToken(null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
      }
    }

    const errorMessage =
      typeof data === 'object' && data?.message
        ? data.message
        : response.statusText || 'Request failed';
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

const buildAuthHeaders = () => {
  const headers = {};
  const token = getAuthToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

const throwFileResponseError = async (response) => {
  const message = await getErrorMessage(response);
  if (response.status === 401 && typeof window !== 'undefined') {
    setAuthToken(null);
    window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
  }
  const error = new Error(message);
  error.status = response.status;
  throw error;
};

// Fetch an authenticated file as a Blob (used for inline image previews when
// the static /uploads URL is not available).
export async function fetchFileBlob(fileId) {
  const response = await fetch(buildUrl(`/files/${fileId}/download`), {
    method: 'GET',
    headers: buildAuthHeaders(),
    credentials: 'include',
  });

  if (!response.ok) {
    await throwFileResponseError(response);
  }

  return response.blob();
}

// Download an authenticated file through fetch so the Bearer token is sent.
// Plain `<a href="/api/...">` links cannot attach the Authorization header and
// fail with 401 whenever session cookies are unavailable (e.g. cross-origin).
export async function downloadFile(fileId, filename = 'download') {
  const response = await fetch(buildUrl(`/files/${fileId}/download`), {
    method: 'GET',
    headers: buildAuthHeaders(),
    credentials: 'include',
  });

  if (!response.ok) {
    await throwFileResponseError(response);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename || 'download';
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser a tick to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

export const api = {
  get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) =>
    request(endpoint, {
      ...options,
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  patch: (endpoint, body, options = {}) =>
    request(endpoint, {
      ...options,
      method: 'PATCH',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  delete: (endpoint, options = {}) => request(endpoint, { ...options, method: 'DELETE' }),
  upload: (endpoint, formData, options = {}) =>
    request(endpoint, {
      ...options,
      method: 'POST',
      body: formData,
    }),
};
