import Icon from '../common/Icon.jsx';

export default function ItemImage({ src, name, category, className = '' }) {
  return (
    <div className={`item-image ${className}`}>
      {src ? <img src={src} alt={name} loading="lazy" /> : <span className="placeholder-art"><Icon name={category} size={56} /><small>No photo</small></span>}
    </div>
  );
}
