export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

export async function api(path, { method = 'GET', body, params } = {}) {
  const query = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString() : '';
  const isForm = body instanceof FormData;
  let response;
  try {
    response = await fetch(`/api${path}${query ? `?${query}` : ''}`, {
      method,
      credentials: 'include',
      headers: { 'X-Requested-With': 'lostfound', ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Session expired: let AuthContext send the user back to login.
    if (response.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('auth-expired'));
    throw new ApiError(data.message || 'The server is not responding. Please try again.', response.status, data.errors);
  }
  return data;
}

export function toFormData(values, files = {}) {
  const form = new FormData();
  Object.entries(values).forEach(([k, v]) => form.append(k, v ?? ''));
  Object.entries(files).forEach(([k, f]) => f && form.append(k, f));
  return form;
}
