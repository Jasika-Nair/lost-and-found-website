import { api } from './api.js';

export const createReport = (kind, body) => api(`/${kind}-reports`, { method: 'POST', body });
export const myReports = (kind) => api(`/${kind}-reports/my`);
export const cancelReport = (kind, id) => api(`/${kind}-reports/${id}/cancel`, { method: 'PATCH' });

export const adminReports = (kind, params) => api(`/admin/${kind}-reports`, { params });
export const lostMatches = (id) => api(`/admin/lost-reports/${id}/matches`);
export const updateLost = (id, body) => api(`/admin/lost-reports/${id}`, { method: 'PATCH', body });
export const foundDuplicates = (id) => api(`/admin/found-reports/${id}/duplicates`);
export const reviewFound = (id, action, body) => api(`/admin/found-reports/${id}/${action}`, { method: 'PATCH', body });
