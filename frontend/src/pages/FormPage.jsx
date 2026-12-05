import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon.jsx';

// Shared layout for the report and claim pages, with a clear success screen.
export default function FormPage({ title, intro, doneText, tab, aside, children }) {
  const [done, setDone] = useState(false);
  const finish = () => {
    setDone(true);
    window.scrollTo(0, 0);
  };
  if (done) {
    return (
      <div className="container section narrow text-center" role="status">
        <Icon name="found" size={64} className="success-icon" />
        <h1>Submitted</h1>
        <p className="lead-text">{doneText}</p>
        <Link to={`/my-activity?tab=${tab}`} className="btn btn-primary btn-lg me-2">Track status</Link>
        <Link to="/items" className="btn btn-outline-primary btn-lg">Browse items</Link>
      </div>
    );
  }
  return (
    <div className="container section narrow">
      <h1>{title}</h1>
      <p className="lead-text">{intro}</p>
      {aside}
      {children(finish)}
    </div>
  );
}
