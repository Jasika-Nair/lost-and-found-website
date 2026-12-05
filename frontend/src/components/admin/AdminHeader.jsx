export default function AdminHeader({ title, subtitle, children }) {
  return (
    <header className="admin-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}
