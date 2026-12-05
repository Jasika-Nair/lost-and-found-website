import ReviewPage from './ReviewPage.jsx';
import { FoundReportDetails } from '../components/admin/ReportDetails.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import { adminReports } from '../services/reportService.js';
import { formatDate } from '../utils/format.js';

const columns = [
  { title: 'Item', render: (r) => <strong>{r.itemName}</strong> },
  { title: 'Submitted by', render: (r) => r.userId?.name },
  { title: 'Found at', render: (r) => r.foundLocation },
  { title: 'Date', render: (r) => formatDate(r.foundDate) },
  { title: 'Status', render: (r) => <StatusBadge status={r.status} /> },
];
const load = (query) => adminReports('found', query);

export default function ManageFoundReports() {
  return (
    <ReviewPage title="Found reports" subtitle="Verify submissions before they are published." columns={columns}
      load={load} searchable="Search reports" statuses={['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']} empty="No found reports."
      Details={FoundReportDetails} detailProp="report" modalTitle={(r) => r.itemName} />
  );
}
