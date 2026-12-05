import ReviewPage from './ReviewPage.jsx';
import { LostReportDetails } from '../components/admin/ReportDetails.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import { adminReports } from '../services/reportService.js';
import { formatDate } from '../utils/format.js';

const columns = [
  { title: 'Item', render: (r) => <strong>{r.itemName}</strong> },
  { title: 'Reported by', render: (r) => r.userId?.name },
  { title: 'Last seen', render: (r) => r.lastSeenLocation },
  { title: 'Date', render: (r) => formatDate(r.lastSeenDate) },
  { title: 'Status', render: (r) => <StatusBadge status={r.status} /> },
];
const load = (query) => adminReports('lost', query);

export default function ManageLostReports() {
  return (
    <ReviewPage title="Lost reports" subtitle="Compare missing items with the inventory." columns={columns}
      load={load} searchable="Search reports" statuses={['PENDING', 'MATCH_FOUND', 'RESOLVED', 'REJECTED', 'CANCELLED']} empty="No lost reports."
      Details={LostReportDetails} detailProp="report" modalTitle={(r) => r.itemName} />
  );
}
