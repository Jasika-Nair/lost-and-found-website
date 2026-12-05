import { useState } from 'react';
import ListPage from '../components/admin/ListPage.jsx';
import ActionButtons from '../components/admin/ActionButtons.jsx';
import Facts from '../components/common/Facts.jsx';
import Modal from '../components/common/Modal.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import { getUsers, setUserStatus } from '../services/itemService.js';
import { formatDate, label } from '../utils/format.js';

export default function ManageUsers() {
  const [selected, setSelected] = useState(null);
  const columns = [
    { title: 'Name', render: (u) => <strong>{u.name}</strong> },
    { title: 'Email', render: (u) => u.email },
    { title: 'Student ID', render: (u) => u.studentId || '-' },
    { title: 'Role', render: (u) => label(u.role) },
    { title: 'Status', render: (u) => <StatusBadge status={u.isActive ? 'ACTIVE' : 'DISABLED'} /> },
    { title: 'Actions', render: (u) => <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setSelected(u)}>Details</button> },
  ];
  return (
    <ListPage key="users" title="User management" subtitle="Registered accounts. Passwords are never shown." columns={columns} load={getUsers} searchable="Search name, email or student ID" empty="No users found.">
      {(reload) => selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <Facts rows={[['Email', selected.email], ['Student ID', selected.studentId], ['Role', label(selected.role)], ['Joined', formatDate(selected.createdAt)], ['Account', selected.isActive ? 'Active' : 'Disabled']]} />
          <ActionButtons actions={[{
            label: selected.isActive ? 'Disable account' : 'Enable account',
            variant: selected.isActive ? 'danger' : 'success',
            show: selected.role !== 'admin',
            run: async () => { await setUserStatus(selected._id, !selected.isActive); setSelected(null); reload(); },
          }]} />
        </Modal>
      )}
    </ListPage>
  );
}
