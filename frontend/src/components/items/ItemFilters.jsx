import { useEffect, useState } from 'react';
import InputField, { SelectField } from '../common/InputField.jsx';

const EMPTY = { category: '', location: '', days: '', colour: '' };
const pick = (v) => ({ category: v.category, location: v.location, days: v.days, colour: v.colour });

export default function ItemFilters({ values, categories, onApply }) {
  const [draft, setDraft] = useState(pick(values));
  useEffect(() => {
    setDraft(pick(values));
  }, [values.category, values.location, values.days, values.colour]);
  const bind = (name) => ({ value: draft[name], onChange: (e) => setDraft({ ...draft, [name]: e.target.value }) });
  return (
    <form className="panel" onSubmit={(e) => { e.preventDefault(); onApply(draft); }}>
      <h2 className="panel-title">Filters</h2>
      <SelectField label="Category" options={categories} placeholder="All categories" {...bind('category')} />
      <InputField label="Found location" placeholder="Library, Canteen..." {...bind('location')} />
      <SelectField label="Found date" placeholder="Any time" options={[{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }]} {...bind('days')} />
      <InputField label="Colour" placeholder="Black, Blue, Red..." {...bind('colour')} />
      <div className="d-grid gap-2">
        <button type="submit" className="btn btn-primary">Apply filters</button>
        <button type="button" className="btn btn-link" onClick={() => { setDraft(EMPTY); onApply(EMPTY); }}>Clear filters</button>
      </div>
    </form>
  );
}
