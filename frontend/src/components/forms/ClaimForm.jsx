import { useState } from 'react';
import InputField, { TextArea } from '../common/InputField.jsx';
import ImageUploader from './ImageUploader.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import Button from '../common/Button.jsx';
import { useForm, required, phoneError } from '../../utils/hooks.js';
import { createClaim } from '../../services/claimService.js';
import { toFormData } from '../../services/api.js';

export default function ClaimForm({ itemId, onDone }) {
  const [proof, setProof] = useState(null);
  const form = useForm({ ownershipDescription: '', uniqueIdentification: '', contactPhone: '' });
  const check = (v) => {
    const errors = { ...required(v, { ownershipDescription: 'This explanation', uniqueIdentification: 'Identifying details', contactPhone: 'Phone number' }), ...phoneError(v.contactPhone) };
    if (!errors.ownershipDescription && v.ownershipDescription.trim().length < 10) errors.ownershipDescription = 'Please write at least 10 characters';
    if (!errors.uniqueIdentification && v.uniqueIdentification.trim().length < 5) errors.uniqueIdentification = 'Please write at least 5 characters';
    return errors;
  };
  const send = async (values) => {
    await createClaim(toFormData({ ...values, itemId }, { proofImage: proof }));
    onDone();
  };
  return (
    <form className="panel" onSubmit={form.submit(send, check)} noValidate>
      <ErrorMessage message={form.error} />
      <TextArea label="Why do you believe this is yours?" required maxLength={1000} {...form.bind('ownershipDescription')} />
      <TextArea label="Details only the owner would know" required maxLength={1000} placeholder="Scratches, stickers, contents, lock screen..." {...form.bind('uniqueIdentification')} />
      <ImageUploader label="Proof of ownership (optional)" file={proof} onChange={setProof} hint="Bill, box or old photo. Only administrators can see it. Up to 3 MB." />
      <InputField label="Phone number" required type="tel" {...form.bind('contactPhone')} />
      <Button type="submit" busy={form.busy} className="btn-lg">Submit claim</Button>
    </form>
  );
}
