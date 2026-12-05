import Icon from './Icon.jsx';

export default function EmptyState({ title, children, icon = 'search' }) {
  return (
    <div className="empty">
      <Icon name={icon} size={40} />
      <p className="empty-title">{title}</p>
      {children}
    </div>
  );
}
