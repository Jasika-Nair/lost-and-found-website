import { Link } from 'react-router-dom';

export default function ClaimButton({ item }) {
  if (item.status !== 'AVAILABLE') {
    return <button type="button" className="btn btn-secondary btn-lg" disabled>{item.status === 'RETURNED' ? 'Already returned' : 'Claim approved, awaiting collection'}</button>;
  }
  return <Link to={`/items/${item._id}/claim`} className="btn btn-primary btn-lg">Claim this item</Link>;
}
