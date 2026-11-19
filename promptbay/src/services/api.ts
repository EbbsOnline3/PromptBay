const API_BASE = 'http://localhost:3001/api';
const SESSION_KEY = 'promptbay-session-token';
const ADMIN_SESSION_KEY = 'promptbay-admin-token';

async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const url = String(input);
  const token = url.includes('/admin') || url.includes('admin-signin')
    ? localStorage.getItem(ADMIN_SESSION_KEY)
    : localStorage.getItem(SESSION_KEY);
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers });
}

// ==================== STORY / ENHANCE ====================

export async function generateStory(prompt: string): Promise<string> {
  const response = await apiFetch(`${API_BASE}/story/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `Story generation failed (${response.status})`);
  }
  const data = await response.json();
  return data.story;
}

export async function enhancePrompt(prompt: string): Promise<string> {
  const response = await apiFetch(`${API_BASE}/story/enhance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `Prompt enhancement failed (${response.status})`);
  }
  const data = await response.json();
  return data.prompt;
}

// ==================== AUTH ====================

export async function signUpAPI(name: string, email: string, password: string) {
  const response = await apiFetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || 'Sign up failed');
  }
  const result = await response.json();
  localStorage.setItem(SESSION_KEY, result.token);
  return result;
}

export async function signInAPI(email: string, password: string) {
  const response = await apiFetch(`${API_BASE}/auth/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || 'Sign in failed');
  }
  const result = await response.json();
  localStorage.setItem(SESSION_KEY, result.token);
  return result;
}

export async function getCurrentUser() {
  const response = await apiFetch(`${API_BASE}/auth/me`);
  if (!response.ok) throw new Error('Session expired');
  return response.json();
}

export async function updatePasswordAPI(currentPassword: string, newPassword: string) {
  const response = await apiFetch(`${API_BASE}/auth/password`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword, newPassword }) });
  if (!response.ok) throw new Error((await response.json()).message || 'Password update failed');
  return response.json();
}

export async function updateProfileAPI(name: string, email: string, currentPassword: string) {
  const response = await apiFetch(`${API_BASE}/auth/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, currentPassword }) });
  if (!response.ok) throw new Error((await response.json()).error || 'Profile update failed');
  return response.json();
}

export async function deleteAccountAPI(password: string) {
  const response = await apiFetch(`${API_BASE}/auth/account`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
  if (!response.ok) throw new Error((await response.json()).message || 'Account deletion failed');
  localStorage.removeItem(SESSION_KEY);
  return response.json();
}

export async function adminSignInAPI(username: string, password: string) {
  const response = await fetch(`${API_BASE}/auth/admin-signin`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
  if (!response.ok) throw new Error((await response.json()).error || 'Admin login failed');
  const result = await response.json();
  localStorage.setItem(ADMIN_SESSION_KEY, result.token);
  return result;
}

export async function getAdminSession() {
  const response = await apiFetch(`${API_BASE}/admin/session`);
  if (!response.ok) throw new Error('Session expired');
  return response.json();
}

export function clearAdminSession() { localStorage.removeItem(ADMIN_SESSION_KEY); }

// ==================== PROMPTS ====================

export async function fetchPrompts(userId: string, options?: { type?: string; search?: string }) {
  const params = new URLSearchParams({ userId });
  if (options?.type) params.set('type', options.type);
  if (options?.search) params.set('search', options.search);
  
  const response = await apiFetch(`${API_BASE}/prompts?${params}`);
  if (!response.ok) throw new Error('Failed to fetch prompts');
  return response.json();
}

export async function savePrompt(userId: string, type: string, prompt: string, formData?: object) {
  const response = await apiFetch(`${API_BASE}/prompts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, type, prompt, formData }),
  });
  if (!response.ok) throw new Error('Failed to save prompt');
  return response.json();
}

export async function deletePromptAPI(promptId: string) {
  const response = await apiFetch(`${API_BASE}/prompts/${promptId}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete prompt');
  return response.json();
}

// ==================== BIBLE ====================

export async function fetchCharacters(userId: string) {
  const response = await apiFetch(`${API_BASE}/bible/characters/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch characters');
  return response.json();
}

export async function saveCharacter(userId: string, data: any) {
  const response = await apiFetch(`${API_BASE}/bible/characters`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, ...data }),
  });
  if (!response.ok) throw new Error('Failed to save character');
  return response.json();
}

export async function updateCharacterAPI(id: string, data: any) {
  const response = await apiFetch(`${API_BASE}/bible/characters/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update character');
  return response.json();
}

export async function deleteCharacterAPI(id: string) {
  const response = await apiFetch(`${API_BASE}/bible/characters/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete character');
  return response.json();
}

export async function fetchLocations(userId: string) {
  const response = await apiFetch(`${API_BASE}/bible/locations/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch locations');
  return response.json();
}

export async function saveLocation(userId: string, data: any) {
  const response = await apiFetch(`${API_BASE}/bible/locations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, ...data }),
  });
  if (!response.ok) throw new Error('Failed to save location');
  return response.json();
}

export async function updateLocationAPI(id: string, data: any) {
  const response = await apiFetch(`${API_BASE}/bible/locations/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update location');
  return response.json();
}

export async function deleteLocationAPI(id: string) {
  const response = await apiFetch(`${API_BASE}/bible/locations/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete location');
  return response.json();
}

export async function fetchProps(userId: string) {
  const response = await apiFetch(`${API_BASE}/bible/props/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch props');
  return response.json();
}

export async function saveProp(userId: string, data: any) {
  const response = await apiFetch(`${API_BASE}/bible/props`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, ...data }),
  });
  if (!response.ok) throw new Error('Failed to save prop');
  return response.json();
}

export async function updatePropAPI(id: string, data: any) {
  const response = await apiFetch(`${API_BASE}/bible/props/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update prop');
  return response.json();
}

export async function deletePropAPI(id: string) {
  const response = await apiFetch(`${API_BASE}/bible/props/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete prop');
  return response.json();
}

// ==================== SETTINGS ====================

export async function fetchSettings(userId: string) {
  const response = await apiFetch(`${API_BASE}/settings/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch settings');
  return response.json();
}

export async function saveSettings(userId: string, data: any) {
  const response = await apiFetch(`${API_BASE}/settings/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to save settings');
  return response.json();
}

// ==================== PROJECTS ====================

export async function fetchProjects(userId: string) {
  const response = await apiFetch(`${API_BASE}/projects/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch projects');
  return response.json();
}

export async function saveProject(userId: string, data: any) {
  const response = await apiFetch(`${API_BASE}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, ...data }),
  });
  if (!response.ok) throw new Error('Failed to save project');
  return response.json();
}

export async function updateProjectAPI(id: string, data: any) {
  const response = await apiFetch(`${API_BASE}/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update project');
  return response.json();
}

export async function deleteProjectAPI(id: string) {
  const response = await apiFetch(`${API_BASE}/projects/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete project');
  return response.json();
}

// ==================== HEALTH ====================

export async function checkHealth() {
  const response = await apiFetch(`${API_BASE}/health`);
  return response.json();
}

// ==================== ADMIN ====================

export async function fetchAdminDashboard() {
  const response = await apiFetch(`${API_BASE}/admin/dashboard`);
  if (!response.ok) throw new Error('Failed to fetch dashboard');
  return response.json();
}

export async function fetchAdminAnalytics() {
  const response = await apiFetch(`${API_BASE}/admin/analytics`);
  if (!response.ok) throw new Error('Failed to fetch analytics');
  return response.json();
}

export async function fetchAdminUsers() {
  const response = await apiFetch(`${API_BASE}/admin/users`);
  if (!response.ok) throw new Error('Failed to fetch users');
  return response.json();
}

export async function deleteAdminUser(id: string) {
  const response = await apiFetch(`${API_BASE}/admin/users/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete user');
  return response.json();
}

export async function fetchAdminPrompts(limit = 50, offset = 0) {
  const response = await apiFetch(`${API_BASE}/admin/prompts?limit=${limit}&offset=${offset}`);
  if (!response.ok) throw new Error('Failed to fetch prompts');
  return response.json();
}

export async function deleteAdminPrompt(id: string) {
  const response = await apiFetch(`${API_BASE}/admin/prompts/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete prompt');
  return response.json();
}

export async function fetchAdminSettings() {
  const response = await apiFetch(`${API_BASE}/admin/settings`);
  if (!response.ok) throw new Error('Failed to fetch settings');
  return response.json();
}

export async function updateAdminSettings(settings: any) {
  const response = await apiFetch(`${API_BASE}/admin/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  if (!response.ok) throw new Error('Failed to update settings');
  return response.json();
}

// ==================== FEEDBACK ====================

export async function submitFeedback(data: {
  user_id?: string;
  user_name?: string;
  user_email?: string;
  rating: number;
  category: string;
  message: string;
}) {
  const response = await apiFetch(`${API_BASE}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || 'Failed to submit feedback');
  }
  return response.json();
}

export async function fetchAdminFeedback(options?: {
  status?: string;
  category?: string;
  search?: string;
}) {
  const params = new URLSearchParams();
  if (options?.status) params.set('status', options.status);
  if (options?.category) params.set('category', options.category);
  if (options?.search) params.set('search', options.search);

  const url = `${API_BASE}/admin/feedback${params.toString() ? '?' + params.toString() : ''}`;
  const response = await apiFetch(url);
  if (!response.ok) throw new Error('Failed to fetch feedback');
  return response.json();
}

export async function updateFeedbackStatus(id: string, status: 'reviewed' | 'resolved') {
  const response = await apiFetch(`${API_BASE}/admin/feedback/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Failed to update feedback');
  return response.json();
}

export async function deleteAdminFeedback(id: string) {
  const response = await apiFetch(`${API_BASE}/admin/feedback/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete feedback');
  return response.json();
}
