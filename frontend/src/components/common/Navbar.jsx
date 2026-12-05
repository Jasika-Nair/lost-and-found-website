import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';

const LINKS = [
  ['/', 'Home'],
  ['/items', 'Browse Items'],
  ['/report-lost', 'Report Lost'],
  ['/report-found', 'Report Found'],
  ['/my-activity', 'My Activity'],
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const signOut = async () => {
    navigate('/');
    await logout();
  };

  return (
    <header className="topbar">
      <div className="container topbar-row">
        <Link to="/" className="brand"><Logo /></Link>
        <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} size={24} />
        </button>
        <nav className={`nav-panel ${open ? 'open' : ''}`} aria-label="Main">
          <ul className="nav-links">
            {LINKS.map(([to, text]) => (
              <li key={to}><NavLink to={to} end={to === '/'}>{text}</NavLink></li>
            ))}
          </ul>
          <div className="nav-auth">
            {user ? (
              <details className="profile" key={pathname}>
                <summary><span className="avatar">{user.name.charAt(0).toUpperCase()}</span><span>{user.name.split(' ')[0]}</span></summary>
                <div className="profile-menu">
                  <p><strong>{user.name}</strong><br />{user.email}</p>
                  {user.role === 'admin' && <Link to="/admin/dashboard">Admin panel</Link>}
                  <Link to="/my-activity">My activity</Link>
                  <button type="button" onClick={signOut}>Log out</button>
                </div>
              </details>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-primary">Log in</Link>
                <Link to="/register" className="btn btn-primary">Register</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
