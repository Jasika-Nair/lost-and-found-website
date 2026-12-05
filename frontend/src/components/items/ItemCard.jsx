import { Link } from 'react-router-dom';
import ItemImage from './ItemImage.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import Icon from '../common/Icon.jsx';
import { formatDate } from '../../utils/format.js';

export default function ItemCard({ item }) {
  return (
    <article className="item-card">
      <ItemImage src={item.image} name={item.name} category={item.category} />
      <div className="item-card-body">
        <div className="d-flex justify-content-between align-items-center gap-2">
          <span className="category-label">{item.category}</span>
          <StatusBadge status={item.status} />
        </div>
        <h3>{item.name}</h3>
        <p className="meta"><Icon name="pin" size={16} /> {item.foundLocation}</p>
        <p className="meta mb-3"><Icon name="calendar" size={16} /> Found {formatDate(item.foundDate)}</p>
        <Link to={`/items/${item._id}`} className="btn btn-outline-primary mt-auto">View details<span className="visually-hidden"> of {item.name}</span></Link>
      </div>
    </article>
  );
}
