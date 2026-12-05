import { useState } from 'react';
import InputField, { SelectField, TextArea } from '../common/InputField.jsx';
import ImageUploader from './ImageUploader.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import Button from '../common/Button.jsx';
import { useForm, required, phoneError } from '../../utils/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { createReport } from '../../services/reportService.js';
import { toFormData } from '../../services/api.js';
import { todayInput } from '../../utils/format.js';

export default function LostItemForm({ onDone }) {
  const { config } = useAuth();
  const [image, setImage] = useState(null);
  const form = useForm({ itemName: '', category: '', description: '', colour: '', brand: '', lastSeenLocation: '', lastSeenDate: '', contactPhone: '' });
  const check = (v) => ({
    ...required(v, { itemName: 'Item name', category: 'Category', description: 'Description', lastSeenLocation: 'Location', lastSeenDate: 'Date', contactPhone: 'Phone number' }),
    ...phoneError(v.contactPhone),
  });
  const send = async (values) => {
    await createReport('lost', toFormData(values, { image }));
    onDone();
  };
  return (
    <form className="panel" onSubmit={form.submit(send, check)} noValidate>
      <ErrorMessage message={form.error} />
      <fieldset>
        <legend>What did you lose?</legend>
        <InputField label="Item name" required placeholder="Wireless Headphones" maxLength={100} {...form.bind('itemName')} />
        <div className="row g-3">
          <SelectField className="col-md-4 mb-3" label="Category" required placeholder="Select" options={config.categories} {...form.bind('category')} />
          <InputField className="col-md-4 mb-3" label="Colour" placeholder="Black" maxLength={40} {...form.bind('colour')} />
          <InputField className="col-md-4 mb-3" label="Brand" placeholder="JBL" maxLength={60} {...form.bind('brand')} />
        </div>
        <TextArea label="Description" required maxLength={1000} placeholder="Size, shape and anything that helps us recognise it" {...form.bind('description')} />
      </fieldset>
      <fieldset>
        <legend>Where and when?</legend>
        <div className="row g-3">
          <InputField className="col-md-7 mb-3" label="Last seen location" required placeholder="College Library" maxLength={120} {...form.bind('lastSeenLocation')} />
          <InputField className="col-md-5 mb-3" label="Last seen date" required type="date" max={todayInput()} {...form.bind('lastSeenDate')} />
        </div>
        <ImageUploader label="Reference photo (optional)" file={image} onChange={setImage} />
      </fieldset>
      <fieldset>
        <legend>How can we reach you?</legend>
        <InputField label="Phone number" required type="tel" {...form.bind('contactPhone')} hint="We will also use your account email." />
      </fieldset>
      <Button type="submit" busy={form.busy} className="btn-lg">Submit lost report</Button>
    </form>
  );
}
