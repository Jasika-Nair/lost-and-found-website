import { Link, useNavigate } from 'react-router-dom';
import ItemSearchBar from '../components/items/ItemSearchBar.jsx';
import ItemGrid from '../components/items/ItemGrid.jsx';
import Loader from '../components/common/Loader.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Icon from '../components/common/Icon.jsx';
import { useAsync } from '../utils/hooks.js';
import { listItems, getCategories } from '../services/itemService.js';

const STEPS = [
  ['Search or report', 'Look through found items. Not there? File a lost-item report.'],
  ['Claim it', 'Share details only the real owner would know.'],
  ['Admin verifies', 'The administrator checks your claim and may ask for more proof.'],
  ['Collect it', 'Show your college ID at the desk and take your item home.'],
];

export default function Home() {
  const navigate = useNavigate();
  const recent = useAsync(() => listItems({ limit: 4 }), []);
  const categories = useAsync(getCategories, []);

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Lost Something? Let&apos;s Help You Find It.</h1>
          <p>One place for everything lost and found on campus.</p>
          <ItemSearchBar large onSearch={(q) => navigate(q ? `/items?search=${encodeURIComponent(q)}` : '/items')} />
          <div className="hero-actions">
            <Link to="/report-lost" className="action-tile lost">
              <Icon name="lost" size={32} />
              <span><strong>I Lost Something</strong><small>Report a missing item</small></span>
            </Link>
            <Link to="/report-found" className="action-tile found">
              <Icon name="found" size={32} />
              <span><strong>I Found Something</strong><small>Help it get back home</small></span>
            </Link>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Recently found items</h2>
          <Link to="/items">View all items</Link>
        </div>
        {recent.loading ? <Loader /> : recent.error ? <ErrorMessage message={recent.error} onRetry={recent.reload} />
          : recent.data.results.length ? <ItemGrid items={recent.data.results} />
          : <EmptyState title="No found items are listed yet." />}
      </section>

      <section className="container section">
        <div className="section-head"><h2>Browse by category</h2></div>
        <ErrorMessage message={categories.error} onRetry={categories.reload} />
        <div className="category-grid">
          {categories.data?.categories.map((c) => (
            <Link key={c.name} to={`/items?category=${encodeURIComponent(c.name)}`} className="category-tile">
              <Icon name={c.name} size={30} />
              <strong>{c.name}</strong>
              <small>{c.count} available</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head"><h2>How it works</h2></div>
        <ol className="steps">
          {STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ol>
      </section>
    </>
  );
}
