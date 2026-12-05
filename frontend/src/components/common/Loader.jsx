export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="loader" role="status">
      <span className="spinner-border text-primary" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
