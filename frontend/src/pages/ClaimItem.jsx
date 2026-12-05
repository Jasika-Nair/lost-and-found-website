import { Link, useParams } from 'react-router-dom';
import FormPage from './FormPage.jsx';
import ClaimForm from '../components/forms/ClaimForm.jsx';
import ItemImage from '../components/items/ItemImage.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useAsync } from '../utils/hooks.js';
import { getItem } from '../services/itemService.js';
import { formatDate } from '../utils/format.js';

export default function ClaimItem() {
  const { id } = useParams();
  const { data, loading, error } = useAsync(() => getItem(id), [id]);
  if (loading) return <Loader />;
  const item = data?.item;
  if (error || item.status !== 'AVAILABLE') {
    return (
      <div className="container section">
        <EmptyState title={error || 'This item can no longer be claimed.'}><Link to="/items" className="btn btn-primary">Back to items</Link></EmptyState>
      </div>
    );
  }
  return (
    <FormPage
      title="Claim this item"
      intro="Your answers are private and are only seen by the administrator."
      tab="claims"
      doneText="Your claim is pending review."
      aside={(
        <div className="item-summary">
          <ItemImage src={item.image} name={item.name} category={item.category} className="thumb" />
          <div>
            <strong>{item.name}</strong>
            <div>{item.foundLocation} &middot; {formatDate(item.foundDate)}</div>
          </div>
        </div>
      )}
    >
      {(done) => <ClaimForm itemId={item._id} onDone={done} />}
    </FormPage>
  );
}
