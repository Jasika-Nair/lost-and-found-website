import { useCallback, useEffect, useState } from 'react';

// Loads data, tracks loading/error, and ignores out-of-date responses.
export function useAsync(fn, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    fn()
      .then((data) => live && setState({ data, loading: false, error: '' }))
      .catch((e) => live && setState({ data: null, loading: false, error: e.message }));
    return () => {
      live = false;
    };
  }, [...deps, version]);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}

export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => {
      const { value } = e.target;
      setValues((v) => ({ ...v, [name]: value }));
      setErrors((x) => ({ ...x, [name]: undefined }));
    },
  });

  // check() returns { field: message }; empty object means valid.
  const submit = (action, check) => async (event) => {
    event.preventDefault();
    const found = check ? check(values) : {};
    setErrors(found);
    setError('');
    if (Object.keys(found).length) {
      setError('Please check the highlighted fields.');
      return;
    }
    setBusy(true);
    try {
      await action(values);
    } catch (e) {
      setErrors(e.errors || {});
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return { values, errors, error, busy, bind, submit };
}

export const required = (values, fields) =>
  Object.fromEntries(Object.entries(fields).filter(([k]) => !String(values[k] ?? '').trim()).map(([k, name]) => [k, `${name} is required`]));

export const phoneError = (phone) => (phone && !/^\+?[\d\s-]{7,20}$/.test(phone) ? { contactPhone: 'Enter a valid phone number' } : {});
