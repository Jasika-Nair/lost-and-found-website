import { Link } from 'react-router-dom';
import AdminHeader from '../components/admin/AdminHeader.jsx';
import StatCard from '../components/admin/StatCard.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import Loader from '../components/common/Loader.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import { useAsync } from '../utils/hooks.js';
import { getDashboard } from '../services/itemService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format.js';

function Recent({ title, to, rows }) {
  return (
    <section className="panel h-100">
      <div className="section-head"><h2 className="panel-title">{title}</h2><Link to={to}>View all</Link></div>
      {rows.length ? (
        <ul className="mini-list">
          {rows.map((r) => (
            <li key={r.id}><span><strong>{r.name}</strong><small>{r.sub}</small></span><StatusBadge status={r.status} /></li>
          ))}
        </ul>
      ) : <p className="muted-text mb-0">Nothing yet.</p>}
    </section>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(getDashboard, []);
  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  const { stats, tasks } = data;
  const todo = [
    [tasks.pendingClaims, 'claim(s) to verify', 'claims'],
    [tasks.awaitingHandover, 'approved claim(s) awaiting handover', 'claims'],
    [tasks.pendingFound, 'found report(s) to review', 'found-reports'],
    [tasks.pendingLost, 'lost report(s) to review', 'lost-reports'],
  ].filter(([count]) => count > 0);

  return (
    <>
      <AdminHeader title="Dashboard" subtitle={`Welcome back, ${user.name}.`}>
        <Link to="/admin/items/add" className="btn btn-primary">+ Add item</Link>
      </AdminHeader>
      <div className="stat-grid">
        <StatCard title="Total found items" value={stats.totalItems} icon="box" to="/admin/items" />
        <StatCard title="Available items" value={stats.availableItems} icon="tag" to="/admin/items" />
        <StatCard title="Total lost reports" value={stats.totalLost} icon="lost" to="/admin/lost-reports" />
        <StatCard title="Pending found reports" value={stats.pendingFound} icon="found" to="/admin/found-reports" />
        <StatCard title="Pending claims" value={stats.pendingClaims} icon="claim" to="/admin/claims" />
        <StatCard title="Returned items" value={stats.returnedItems} icon="history" to="/admin/returned-items" />
      </div>
      <section className="panel tasks">
        <h2 className="panel-title">Needs your attention</h2>
        {todo.length ? (
          <ul>{todo.map(([count, text, to]) => <li key={text}><Link to={`/admin/${to}`}><strong>{count}</strong> {text}</Link></li>)}</ul>
        ) : <p className="mb-0">You are all caught up.</p>}
      </section>
      <div className="row g-3">
        <div className="col-xl-6"><Recent title="Recent claims" to="/admin/claims" rows={data.recentClaims.map((c) => ({ id: c._id, name: c.itemId?.name || 'Removed item', sub: `${c.userId?.name} - ${formatDate(c.createdAt)}`, status: c.status }))} /></div>
        <div className="col-xl-6"><Recent title="Recent lost reports" to="/admin/lost-reports" rows={data.recentLost.map((r) => ({ id: r._id, name: r.itemName, sub: r.lastSeenLocation, status: r.status }))} /></div>
        <div className="col-xl-6"><Recent title="Recent found reports" to="/admin/found-reports" rows={data.recentFound.map((r) => ({ id: r._id, name: r.itemName, sub: r.foundLocation, status: r.status }))} /></div>
        <div className="col-xl-6"><Recent title="Recently added items" to="/admin/items" rows={data.recentItems.map((i) => ({ id: i._id, name: i.name, sub: i.foundLocation, status: i.status }))} /></div>
      </div>
      <section className="panel mt-3">
        <h2 className="panel-title">Activity overview</h2>
        {data.activity.length ? (
          <ul className="mini-list">
            {data.activity.map((a) => <li key={a._id}><span><strong>{a.summary}</strong><small>{a.adminId?.name} - {new Date(a.createdAt).toLocaleString('en-IN')}</small></span></li>)}
          </ul>
        ) : <p className="muted-text mb-0">No administrative actions yet.</p>}
      </section>
    </>
  );
}
