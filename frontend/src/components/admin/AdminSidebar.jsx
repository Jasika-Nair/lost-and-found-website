import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../common/Icon.jsx';
import Logo from '../common/Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const LINKS = [
  ['dashboard', 'Dashboard', 'home'],
  ['items', 'Manage Items', 'box'],
  ['lost-reports', 'Lost Reports', 'lost'],
  ['found-reports', 'Found Reports', 'found'],
  ['claims', 'Claims', 'claim'],
  ['returned-items', 'Returned Items', 'history'],
  ['users', 'User Management', 'users'],
];

export default function AdminSidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const signOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-head">
        <Link to="/admin/dashboard" className="brand"><Logo text="Admin panel" /></Link>
        <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} size={24} /></button>
      </div>
      <nav className={open ? 'open' : ''} aria-label="Admin">
        {LINKS.map(([to, text, icon]) => <NavLink key={to} to={`/admin/${to}`}><Icon name={icon} /> {text}</NavLink>)}
        <div className="sidebar-foot">
          <Link to="/">View public site</Link>
          <button type="button" onClick={signOut}>Log out</button>
        </div>
      </nav>
    </aside>
  );
}
