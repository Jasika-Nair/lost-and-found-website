import { useEffect, useState } from 'react';
import { FormField } from '../common/InputField.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageUploader({ label = 'Photo (optional)', file, onChange, current, hint }) {
  const [error, setError] = useState('');
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!file) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const chosen = e.target.files[0];
    const problem = !chosen ? '' : !TYPES.includes(chosen.type) ? 'Choose a JPG, PNG or WEBP image' : chosen.size > 3 * 1024 * 1024 ? 'Image must be 3 MB or smaller' : '';
    setError(problem);
    if (problem) e.target.value = '';
    onChange(problem ? null : chosen || null);
  };

  return (
    <FormField label={label} error={error} hint={hint || 'JPG, PNG or WEBP, up to 3 MB'}>
      {(f) => (
        <>
          <input {...f} type="file" accept={TYPES.join(',')} className={`form-control ${f.className}`} onChange={pick} />
          {(preview || current) && <img className="upload-preview" src={preview || current} alt="Selected" />}
        </>
      )}
    </FormField>
  );
}
