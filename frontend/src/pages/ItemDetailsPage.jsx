import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ItemDetails from '../components/items/ItemDetails.jsx';
import SimilarItems from '../components/items/SimilarItems.jsx';
import ClaimButton from '../components/items/ClaimButton.jsx';
import Modal from '../components/common/Modal.jsx';
import ContactInfo from '../components/common/ContactInfo.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useAsync } from '../utils/hooks.js';
import { getItem } from '../services/itemService.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const { config } = useAuth();
  const [contact, setContact] = useState(false);
  const { data, loading, error } = useAsync(() => getItem(id), [id]);

  // data may still belong to the previous item for one render after navigating
  if (loading || (data && data.item._id !== id)) return <Loader />;
  if (error) {
    return (
      <div className="container section">
        <EmptyState title={error}><Link to="/items" className="btn btn-primary">Back to items</Link></EmptyState>
      </div>
    );
  }
  const { item, similar } = data;
  return (
    <div className="container section">
      <Link to="/items" className="back-link">&larr; Back to all items</Link>
      <ItemDetails item={item}>
        <div className="d-flex flex-wrap gap-2">
          <ClaimButton item={item} />
          <button type="button" className="btn btn-outline-primary btn-lg" onClick={() => setContact(true)}>Contact administrator</button>
        </div>
      </ItemDetails>
      <SimilarItems items={similar} />
      {contact && (
        <Modal title="Contact administrator" onClose={() => setContact(false)}>
          <ContactInfo contact={config.contact} />
        </Modal>
      )}
    </div>
  );
}
