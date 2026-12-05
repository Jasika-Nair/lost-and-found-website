import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ItemSearchBar from '../components/items/ItemSearchBar.jsx';
import ItemFilters from '../components/items/ItemFilters.jsx';
import ItemGrid from '../components/items/ItemGrid.jsx';
import Pagination from '../components/common/Pagination.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import Loader from '../components/common/Loader.jsx';
import { useAsync } from '../utils/hooks.js';
import { listItems } from '../services/itemService.js';
import { useAuth } from '../context/AuthContext.jsx';

const KEYS = ['search', 'category', 'location', 'days', 'colour', 'page'];

export default function BrowseItems() {
  const { config } = useAuth();
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  // The URL is the source of truth, so searches can be shared and Back works.
  const query = Object.fromEntries(KEYS.map((k) => [k, params.get(k) || '']));
  const { data, loading, error, reload } = useAsync(() => listItems(query), [params.toString()]);

  const update = (changes) => {
    const next = { ...query, page: '', ...changes };
    setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)));
  };
  const active = ['category', 'location', 'days', 'colour'].filter((k) => query[k]).length;

  return (
    <div className="container section">
      <h1>Browse found items</h1>
      <ItemSearchBar initial={query.search} onSearch={(search) => update({ search })} />
      <button type="button" className="btn btn-outline-primary filter-toggle" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
        {showFilters ? 'Hide filters' : `Show filters${active ? ` (${active})` : ''}`}
      </button>
      <div className="browse-layout">
        <aside className={showFilters ? 'open' : ''}>
          <ItemFilters values={query} categories={config.categories} onApply={(f) => { update(f); setShowFilters(false); }} />
        </aside>
        <div aria-live="polite">
          {loading ? <Loader /> : error ? <ErrorMessage message={error} onRetry={reload} /> : data.results.length ? (
            <>
              <p className="result-count">{data.total} {data.total === 1 ? 'item' : 'items'} available</p>
              <ItemGrid items={data.results} />
              <Pagination page={data.page} pages={data.pages} onChange={(page) => update({ page: String(page) })} />
            </>
          ) : (
            <EmptyState title="No matching items found. You can submit a lost-item report.">
              <Link to="/report-lost" className="btn btn-primary">Report a lost item</Link>
            </EmptyState>
          )}
        </div>
      </div>
    </div>
  );
}
