import ItemImage from './ItemImage.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import Facts from '../common/Facts.jsx';
import { formatDate } from '../../utils/format.js';

export default function ItemDetails({ item, children }) {
  return (
    <div className="row g-4">
      <div className="col-lg-6"><ItemImage src={item.image} name={item.name} category={item.category} className="large" /></div>
      <div className="col-lg-6">
        <StatusBadge status={item.status} />
        <h1 className="mt-2">{item.name}</h1>
        <p className="lead-text">{item.description}</p>
        <Facts rows={[['Category', item.category], ['Colour', item.colour], ['Brand', item.brand], ['Found at', item.foundLocation], ['Found on', formatDate(item.foundDate)]]} />
        {children}
      </div>
    </div>
  );
}
