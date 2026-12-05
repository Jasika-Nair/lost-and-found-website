import { useState } from 'react';
import InputField, { SelectField, TextArea } from '../common/InputField.jsx';
import ImageUploader from '../forms/ImageUploader.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import Button from '../common/Button.jsx';
import { useForm, required } from '../../utils/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { createItem, updateItem } from '../../services/itemService.js';
import { toFormData } from '../../services/api.js';
import { todayInput, label } from '../../utils/format.js';

const FIELDS = ['name', 'category', 'description', 'colour', 'brand', 'foundLocation', 'storageLocation', 'privateDetails'];

export default function ItemForm({ item, onDone }) {
  const { config } = useAuth();
  const [image, setImage] = useState(null);
  const form = useForm({
    ...Object.fromEntries(FIELDS.map((f) => [f, item?.[f] || ''])),
    foundDate: item ? item.foundDate.slice(0, 10) : '',
    status: item?.status || 'AVAILABLE',
  });
  const check = (v) => required(v, { name: 'Item name', category: 'Category', description: 'Description', foundLocation: 'Found location', foundDate: 'Found date', storageLocation: 'Storage location' });
  const send = async (values) => {
    const body = toFormData(values, { image });
    await (item ? updateItem(item._id, body) : createItem(body));
    onDone();
  };
  const locked = item && ['CLAIM_PENDING', 'RETURNED'].includes(item.status);

  return (
    <form className="panel" onSubmit={form.submit(send, check)} noValidate>
      <ErrorMessage message={form.error} />
      <fieldset>
        <legend>Public details</legend>
        <div className="row g-3">
          <InputField className="col-md-8 mb-3" label="Item name" required maxLength={100} {...form.bind('name')} />
          <SelectField className="col-md-4 mb-3" label="Category" required placeholder="Select" options={config.categories} {...form.bind('category')} />
        </div>
        <TextArea label="Description" required maxLength={1000} hint="Visible to everyone. Leave out unique marks and contents." {...form.bind('description')} />
        <div className="row g-3">
          <InputField className="col-md-6 mb-3" label="Colour" maxLength={40} {...form.bind('colour')} />
          <InputField className="col-md-6 mb-3" label="Brand" maxLength={60} {...form.bind('brand')} />
          <InputField className="col-md-7 mb-3" label="Found location" required maxLength={120} {...form.bind('foundLocation')} />
          <InputField className="col-md-5 mb-3" label="Found date" required type="date" max={todayInput()} {...form.bind('foundDate')} />
        </div>
        <ImageUploader label="Item image" file={image} onChange={setImage} current={item?.image} />
      </fieldset>
      <fieldset className="private">
        <legend>Private (administrators only)</legend>
        <InputField label="Storage location" required maxLength={120} placeholder="College Office, shelf 3" {...form.bind('storageLocation')} />
        <TextArea label="Private identifying details" maxLength={1000} hint="Used to verify ownership claims." {...form.bind('privateDetails')} />
        {item && (
          <SelectField label="Status" disabled={locked} hint={locked ? 'Managed by the claim process.' : undefined}
            options={(locked ? [item.status] : ['AVAILABLE', 'ARCHIVED']).map((s) => ({ value: s, label: label(s) }))} {...form.bind('status')} />
        )}
      </fieldset>
      <Button type="submit" busy={form.busy} className="btn-lg">{item ? 'Save changes' : 'Add item'}</Button>
    </form>
  );
}
