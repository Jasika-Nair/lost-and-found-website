import { label } from '../../utils/format.js';

const TONE = {
  AVAILABLE: 'good', APPROVED: 'good', COMPLETED: 'good', RESOLVED: 'good', ACTIVE: 'good',
  PENDING: 'wait', CLAIM_PENDING: 'wait', ADDITIONAL_INFO_REQUIRED: 'wait', MATCH_FOUND: 'info', RETURNED: 'info',
  REJECTED: 'bad', DISABLED: 'bad',
};

export default function StatusBadge({ status }) {
  return <span className={`status ${TONE[status] || 'muted'}`}>{label(status)}</span>;
}
