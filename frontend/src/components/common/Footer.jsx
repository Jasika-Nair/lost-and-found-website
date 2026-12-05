import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import ContactInfo from './ContactInfo.jsx';

export default function Footer() {
  const { config } = useAuth();
  return (
    <footer className="footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-5">
            <Logo />
            <p className="mt-2">Helping students and staff get their belongings back.</p>
          </div>
          <div className="col-md-3">
            <h2>Quick links</h2>
            <ul>
              <li><Link to="/items">Browse items</Link></li>
              <li><Link to="/report-lost">Report a lost item</Link></li>
              <li><Link to="/report-found">Report a found item</Link></li>
            </ul>
          </div>
          <div className="col-md-4">
            <h2>Contact the administrator</h2>
            <ContactInfo contact={config.contact} />
          </div>
        </div>
      </div>
    </footer>
  );
}
