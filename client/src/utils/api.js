const API_BASE = process.env.REACT_APP_API_URL || '';

export function getAuthToken() {
  return localStorage.getItem('pmshri_token') || '';
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('pmshri_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  localStorage.setItem('pmshri_token', token);
  localStorage.setItem('pmshri_user', JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem('pmshri_token');
  localStorage.removeItem('pmshri_user');
}

export async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (
      response.status === 401 &&
      token &&
      !path.startsWith('/api/auth/login')
    ) {
      clearAuthSession();
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}
