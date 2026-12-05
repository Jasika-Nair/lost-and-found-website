import { api } from './api.js';

export const createClaim = (body) => api('/claims', { method: 'POST', body });
export const myClaims = () => api('/claims/my');
export const cancelClaim = (id) => api(`/claims/${id}/cancel`, { method: 'PATCH' });
export const respondClaim = (id, body) => api(`/claims/${id}/respond`, { method: 'PATCH', body });

export const adminClaims = (params) => api('/admin/claims', { params });
export const claimAction = (id, action, body) => api(`/admin/claims/${id}/${action}`, { method: 'PATCH', body });
export const claimantLostReports = (id) => api(`/admin/claims/${id}/lost-reports`);
export const proofUrl = (id) => `/api/admin/claims/${id}/proof`;
