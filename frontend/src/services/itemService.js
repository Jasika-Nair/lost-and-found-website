import { api } from './api.js';

export const getConfig = () => api('/config');
export const listItems = (params) => api('/items', { params });
export const getCategories = () => api('/items/categories');
export const getItem = (id) => api(`/items/${encodeURIComponent(id)}`);

export const adminListItems = (params) => api('/admin/items', { params });
export const adminGetItem = (id) => api(`/admin/items/${id}`);
export const createItem = (body) => api('/admin/items', { method: 'POST', body });
export const updateItem = (id, body) => api(`/admin/items/${id}`, { method: 'PUT', body });
export const archiveItem = (id) => api(`/admin/items/${id}/archive`, { method: 'PATCH' });
export const deleteItem = (id) => api(`/admin/items/${id}`, { method: 'DELETE' });

export const getDashboard = () => api('/admin/dashboard');
export const getReturned = (params) => api('/admin/returned-items', { params });
export const getUsers = (params) => api('/admin/users', { params });
export const setUserStatus = (id, isActive) => api(`/admin/users/${id}/status`, { method: 'PATCH', body: { isActive } });
