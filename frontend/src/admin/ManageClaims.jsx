import ReviewPage from './ReviewPage.jsx';
import ClaimDetails from '../components/admin/ClaimDetails.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import { adminClaims } from '../services/claimService.js';
import { formatDate } from '../utils/format.js';

const columns = [
  { title: 'Item', render: (c) => <strong>{c.itemId?.name || 'Removed item'}</strong> },
  { title: 'Claimant', render: (c) => c.userId?.name },
  { title: 'Submitted', render: (c) => formatDate(c.createdAt) },
  { title: 'Proof', render: (c) => (c.proofImage ? 'Attached' : 'None') },
  { title: 'Status', render: (c) => <StatusBadge status={c.status} /> },
];

export default function ManageClaims() {
  return (
    <ReviewPage title="Claims" subtitle="Verify ownership and confirm handovers." columns={columns} load={adminClaims}
      statuses={['PENDING', 'ADDITIONAL_INFO_REQUIRED', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED']} empty="No claims."
      Details={ClaimDetails} detailProp="claim" modalTitle={(c) => `Claim: ${c.itemId?.name || 'item'}`} />
  );
}
