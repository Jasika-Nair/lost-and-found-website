import { useState } from 'react';
import AdminHeader from './AdminHeader.jsx';
import AdminTable from './AdminTable.jsx';
import Loader from '../common/Loader.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import Pagination from '../common/Pagination.jsx';
import { useAsync } from '../../utils/hooks.js';
import { label } from '../../utils/format.js';

// Search + status filter + table + pagination, shared by the admin list pages.
export default function ListPage({ title, subtitle, action, load, columns, statuses, searchable, empty, children }) {
  const [text, setText] = useState('');
  const [query, setQuery] = useState({ search: '', status: '', page: 1 });
  const { data, loading, error, reload } = useAsync(() => load(query), [load, JSON.stringify(query)]);

  return (
    <>
      <AdminHeader title={title} subtitle={subtitle}>{action}</AdminHeader>
      {(searchable || statuses) && (
        <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setQuery({ ...query, search: text.trim(), page: 1 }); }}>
          {searchable && (
            <>
              <input type="search" className="form-control" placeholder={searchable} aria-label="Search" value={text} onChange={(e) => setText(e.target.value)} />
              <button type="submit" className="btn btn-primary">Search</button>
            </>
          )}
          {statuses && (
            <select className="form-select" aria-label="Filter by status" value={query.status} onChange={(e) => setQuery({ ...query, status: e.target.value, page: 1 })}>
              <option value="">All statuses</option>
              {statuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}
            </select>
          )}
        </form>
      )}
      {loading && !data ? <Loader /> : error ? <ErrorMessage message={error} onRetry={reload} /> : data && (
        <>
          <AdminTable columns={columns} rows={data.results} empty={empty} />
          <Pagination page={data.page} pages={data.pages} onChange={(page) => setQuery({ ...query, page })} />
        </>
      )}
      {children?.(reload)}
    </>
  );
}
