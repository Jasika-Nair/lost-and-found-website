import ListPage from '../components/admin/ListPage.jsx';
import Person from '../components/admin/Person.jsx';
import { getReturned } from '../services/itemService.js';
import { formatDate, shortId } from '../utils/format.js';

const columns = [
  { title: 'Item', render: (c) => <><strong>{c.itemId?.name}</strong><br /><code>{shortId(c.itemId?._id)}</code></> },
  { title: 'Category', render: (c) => c.itemId?.category },
  { title: 'Returned to', render: (c) => <Person user={c.userId} phone={c.contactPhone} /> },
  { title: 'Return date', render: (c) => formatDate(c.returnedAt) },
  { title: 'Handover notes', render: (c) => c.handoverNotes || '-' },
];

export default function ReturnedItems() {
  return <ListPage key="returned" title="Returned items" subtitle="Completed handovers." columns={columns} load={getReturned} empty="No items have been returned yet." />;
}
