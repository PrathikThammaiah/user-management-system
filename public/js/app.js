const API_BASE = '/api';

function setToken(token) {
  localStorage.setItem('token', token);
}

function getToken() {
  return localStorage.getItem('token');
}

function clearToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function setUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

function getUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

function showError(el, messages) {
  el.textContent = Array.isArray(messages) ? messages.join(' ') : messages;
  el.style.display = 'block';
}

function hideError(el) {
  el.style.display = 'none';
  el.textContent = '';
}

// Thin wrapper around fetch that attaches the JWT (if present) and
// normalizes error handling so every page can use try/catch consistently.
async function apiRequest(endpoint, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong.');
    error.errors = data.errors;
    throw error;
  }

  return data;
}
