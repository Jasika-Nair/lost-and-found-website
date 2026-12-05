export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

export const todayInput = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const label = (status = '') => {
  const text = status.replace(/_/g, ' ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const shortId = (id = '') => `#${String(id).slice(-6).toUpperCase()}`;

export const POSSESSION_LABELS = {
  WITH_FINDER: 'I currently have the item',
  HANDED_TO_OFFICE: 'I handed it over to the college office',
  HANDED_TO_SECURITY: 'I handed it over to security',
  OTHER: 'Other',
};
