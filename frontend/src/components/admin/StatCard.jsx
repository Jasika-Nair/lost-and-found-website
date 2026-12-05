import { Link } from 'react-router-dom';
import Icon from '../common/Icon.jsx';

export default function StatCard({ title, value, icon, to }) {
  return (
    <Link to={to} className="stat-card">
      <span className="stat-icon"><Icon name={icon} size={24} /></span>
      <span><strong>{value}</strong><small>{title}</small></span>
    </Link>
  );
}
