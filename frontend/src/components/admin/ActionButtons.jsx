import { useState } from 'react';
import Button from '../common/Button.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';

// actions: [{ label, variant, show, run }]. Shows busy state and server errors.
export default function ActionButtons({ actions }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const click = async (action) => {
    setBusy(action.label);
    setError('');
    try {
      await action.run();
    } catch (e) {
      const fields = Object.values(e.errors || {});
      setError(fields.length ? fields.join('. ') : e.message);
    } finally {
      setBusy('');
    }
  };
  return (
    <>
      <ErrorMessage message={error} />
      <div className="d-flex flex-wrap gap-2">
        {actions.filter((a) => a.show !== false).map((a) => (
          <Button key={a.label} variant={a.variant} busy={busy === a.label} disabled={Boolean(busy)} onClick={() => click(a)}>{a.label}</Button>
        ))}
      </div>
    </>
  );
}
