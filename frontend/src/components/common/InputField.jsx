import { useId } from 'react';

export function FormField({ label, error, hint, required, className = 'mb-3', children }) {
  const id = useId();
  return (
    <div className={className}>
      <label className="form-label" htmlFor={id}>
        {label}
        {required ? <span className="req" aria-hidden="true"> *</span> : null}
      </label>
      {children({ id, className: error ? 'is-invalid' : '', 'aria-invalid': Boolean(error), 'aria-required': required })}
      {error && <div className="invalid-feedback d-block">{error}</div>}
      {hint && !error && <div className="form-text">{hint}</div>}
    </div>
  );
}

export default function InputField({ label, error, hint, required, className, ...props }) {
  return (
    <FormField {...{ label, error, hint, required, className }}>
      {(f) => <input {...props} {...f} className={`form-control ${f.className}`} />}
    </FormField>
  );
}

export function TextArea({ label, error, hint, required, className, rows = 3, ...props }) {
  return (
    <FormField {...{ label, error, hint, required, className }}>
      {(f) => <textarea rows={rows} {...props} {...f} className={`form-control ${f.className}`} />}
    </FormField>
  );
}

export function SelectField({ label, error, hint, required, className, options, placeholder, ...props }) {
  return (
    <FormField {...{ label, error, hint, required, className }}>
      {(f) => (
        <select {...props} {...f} className={`form-select ${f.className}`}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => {
            const option = typeof o === 'string' ? { value: o, label: o } : o;
            return <option key={option.value} value={option.value}>{option.label}</option>;
          })}
        </select>
      )}
    </FormField>
  );
}
