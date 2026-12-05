import EmptyState from '../common/EmptyState.jsx';

// columns: [{ title, render(row) }]. On phones each row becomes a card.
export default function AdminTable({ columns, rows, empty = 'Nothing to show.' }) {
  if (!rows.length) return <EmptyState title={empty} />;
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead><tr>{columns.map((c) => <th key={c.title} scope="col">{c.title}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id}>{columns.map((c) => <td key={c.title} data-label={c.title}><div>{c.render(row)}</div></td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
