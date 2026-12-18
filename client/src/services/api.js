// API client utility for unified backend requests

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

// Fired when the server rejects the session (expired/invalid token).
export const UNAUTHORIZED_EVENT = 'collabsphere:unauthorized';

export const getAuthToken = () => {
  return localStorage.getItem('collabsphere_token');
};

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('collabsphere_token', token);
  } else {
    localStorage.removeItem('collabsphere_token');
  }
};

export async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('/') ? `${API_BASE}${endpoint}` : `${API_BASE}/${endpoint}`;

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

  const response = await fetch(url, config);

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
