import { useState } from 'react';
import { Link } from 'react-router-dom';
import ListPage from '../components/admin/ListPage.jsx';
import ActionButtons from '../components/admin/ActionButtons.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import Modal from '../components/common/Modal.jsx';
import { adminListItems, archiveItem, deleteItem } from '../services/itemService.js';
import { formatDate, shortId } from '../utils/format.js';

export default function ManageItems() {
  const [confirm, setConfirm] = useState(null); // { item, type }
  const columns = [
    { title: 'Item ID', render: (i) => <code>{shortId(i._id)}</code> },
    { title: 'Item name', render: (i) => <strong>{i.name}</strong> },
    { title: 'Category', render: (i) => i.category },
    { title: 'Found location', render: (i) => i.foundLocation },
    { title: 'Found date', render: (i) => formatDate(i.foundDate) },
    { title: 'Status', render: (i) => <StatusBadge status={i.status} /> },
    {
      title: 'Actions',
      render: (i) => (
        <div className="row-actions">
          <Link className="btn btn-sm btn-outline-primary" to={`/admin/items/${i._id}/edit`}>Edit</Link>
          {i.status !== 'ARCHIVED' && <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setConfirm({ item: i, type: 'Archive' })}>Archive</button>}
          {i.status !== 'RETURNED' && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setConfirm({ item: i, type: 'Delete' })}>Delete</button>}
        </div>
      ),
    },
  ];
  return (
    <ListPage key="items" title="Manage items" subtitle="The central found-item inventory." columns={columns} load={adminListItems}
      searchable="Search name, category, location" statuses={['AVAILABLE', 'CLAIM_PENDING', 'RETURNED', 'ARCHIVED']}
      empty="No items found." action={<Link to="/admin/items/add" className="btn btn-primary">+ Add item</Link>}>
      {(reload) => confirm && (
        <Modal title={`${confirm.type} item?`} onClose={() => setConfirm(null)}>
          <p>
            {confirm.type === 'Archive'
              ? `"${confirm.item.name}" will be hidden from the public. Its history is kept.`
              : `"${confirm.item.name}" will be removed permanently. Use this only for entries made by mistake.`}
          </p>
          <ActionButtons actions={[
            {
              label: confirm.type,
              variant: 'danger',
              run: async () => {
                await (confirm.type === 'Archive' ? archiveItem : deleteItem)(confirm.item._id);
                setConfirm(null);
                reload();
              },
            },
            { label: 'Cancel', variant: 'outline-secondary', run: () => setConfirm(null) },
          ]} />
        </Modal>
      )}
    </ListPage>
  );
}
