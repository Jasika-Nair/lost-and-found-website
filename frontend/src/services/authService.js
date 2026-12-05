import { api } from './api.js';

export const me = () => api('/auth/me');
export const login = (body) => api('/auth/login', { method: 'POST', body });
export const register = (body) => api('/auth/register', { method: 'POST', body });
export const logout = () => api('/auth/logout', { method: 'POST' });
