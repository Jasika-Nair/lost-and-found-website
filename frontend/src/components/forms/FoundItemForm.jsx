import { useState } from 'react';
import InputField, { SelectField, TextArea } from '../common/InputField.jsx';
import ImageUploader from './ImageUploader.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import Button from '../common/Button.jsx';
import { useForm, required, phoneError } from '../../utils/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { createReport } from '../../services/reportService.js';
import { toFormData } from '../../services/api.js';
import { todayInput, POSSESSION_LABELS } from '../../utils/format.js';

const needs = (status) => Boolean(status) && status !== 'WITH_FINDER';

export default function FoundItemForm({ onDone }) {
  const { config } = useAuth();
  const [image, setImage] = useState(null);
  const form = useForm({ itemName: '', category: '', description: '', colour: '', foundLocation: '', foundDate: '', possessionStatus: '', handoverDetails: '', contactPhone: '' });
  const check = (v) => ({
    ...required(v, { itemName: 'Item name', category: 'Category', description: 'Description', foundLocation: 'Location', foundDate: 'Date', possessionStatus: 'This choice', contactPhone: 'Phone number', ...(needs(v.possessionStatus) && { handoverDetails: 'Handover details' }) }),
    ...phoneError(v.contactPhone),
  });
  const send = async (values) => {
    await createReport('found', toFormData(values, { image }));
    onDone();
  };
  return (
    <form className="panel" onSubmit={form.submit(send, check)} noValidate>
      <ErrorMessage message={form.error} />
      <fieldset>
        <legend>What did you find?</legend>
        <InputField label="Item name" required placeholder="Black Wallet" maxLength={100} {...form.bind('itemName')} />
        <div className="row g-3">
          <SelectField className="col-md-6 mb-3" label="Category" required placeholder="Select" options={config.categories} {...form.bind('category')} />
          <InputField className="col-md-6 mb-3" label="Colour" maxLength={40} {...form.bind('colour')} />
        </div>
        <TextArea label="Description" required maxLength={1000} {...form.bind('description')} hint="Do not list contents or unique marks. The real owner will use those to prove ownership." />
        <ImageUploader file={image} onChange={setImage} />
      </fieldset>
      <fieldset>
        <legend>Where and when?</legend>
        <div className="row g-3">
          <InputField className="col-md-7 mb-3" label="Found location" required placeholder="College Canteen" maxLength={120} {...form.bind('foundLocation')} />
          <InputField className="col-md-5 mb-3" label="Found date" required type="date" max={todayInput()} {...form.bind('foundDate')} />
        </div>
      </fieldset>
      <fieldset>
        <legend>Where is the item now?</legend>
        <SelectField label="Current possession" required placeholder="Select" options={Object.entries(POSSESSION_LABELS).map(([value, label]) => ({ value, label }))} {...form.bind('possessionStatus')} />
        {needs(form.values.possessionStatus) && <InputField label="Handover location or details" required maxLength={300} {...form.bind('handoverDetails')} />}
        <InputField label="Phone number" required type="tel" {...form.bind('contactPhone')} />
      </fieldset>
      <Button type="submit" busy={form.busy} className="btn-lg">Submit found report</Button>
    </form>
  );
}
