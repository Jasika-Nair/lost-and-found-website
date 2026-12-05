import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminHeader from '../components/admin/AdminHeader.jsx';
import ItemForm from '../components/admin/ItemForm.jsx';
import Loader from '../components/common/Loader.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import { useAsync } from '../utils/hooks.js';
import { adminGetItem } from '../services/itemService.js';

// Used for both /admin/items/add and /admin/items/:id/edit
export default function AddItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useAsync(() => (id ? adminGetItem(id) : Promise.resolve({})), [id]);
  return (
    <div className="form-column">
      <Link to="/admin/items" className="back-link">&larr; Back to items</Link>
      <AdminHeader title={id ? 'Edit item' : 'Add found item'} subtitle={id ? undefined : 'Register an item handed in to the office or security.'} />
      {loading ? <Loader /> : error ? <ErrorMessage message={error} /> : <ItemForm key={id || 'new'} item={data.item} onDone={() => navigate('/admin/items')} />}
    </div>
  );
}
