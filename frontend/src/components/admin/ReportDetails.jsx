import { useState } from 'react';
import { Link } from 'react-router-dom';
import Facts from '../common/Facts.jsx';
import Person from './Person.jsx';
import ActionButtons from './ActionButtons.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import Loader from '../common/Loader.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import InputField, { SelectField, TextArea } from '../common/InputField.jsx';
import { useAsync } from '../../utils/hooks.js';
import { lostMatches, updateLost, foundDuplicates, reviewFound } from '../../services/reportService.js';
import { formatDate, label, POSSESSION_LABELS } from '../../utils/format.js';

function Matches({ state, selected, onSelect, name, empty, noneLabel }) {
  if (state.loading) return <Loader text="Comparing with inventory..." />;
  if (state.error) return <ErrorMessage message={state.error} />;
  const { matches } = state.data;
  if (!matches.length) return <p className="muted-text">{empty}</p>;
  return (
    <fieldset className="match-list">
      <legend className="visually-hidden">Possible matches</legend>
      {noneLabel && <label><input type="radio" name={name} checked={!selected} onChange={() => onSelect('')} /> <span>{noneLabel}</span></label>}
      {matches.map(({ item, score, reasons }) => (
        <label key={item._id}>
          <input type="radio" name={name} checked={selected === item._id} onChange={() => onSelect(item._id)} />
          <span>
            <strong>{item.name}</strong> <span className="score">{score}% match</span><br />
            <small>{item.foundLocation}, {formatDate(item.foundDate)} &middot; {reasons.join('; ')}</small><br />
            <Link to={`/items/${item._id}`} target="_blank" rel="noopener">Open item</Link>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function LostReportDetails({ report, onDone }) {
  const matches = useAsync(() => lostMatches(report._id), [report._id]);
  const [values, setValues] = useState({
    status: report.status, adminNotes: report.adminNotes || '', userMessage: report.userMessage || '',
    matchedItemId: report.matchedItemId?._id || '',
  });
  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });
  const closed = report.status === 'CANCELLED';

  return (
    <>
      <StatusBadge status={report.status} />
      {report.image && <img className="detail-photo" src={report.image} alt="Reference" />}
      <Facts rows={[
        ['Reported by', <Person user={report.userId} phone={report.contactPhone} />],
        ['Category', report.category], ['Colour', report.colour], ['Brand', report.brand],
        ['Last seen', `${report.lastSeenLocation}, ${formatDate(report.lastSeenDate)}`],
        ['Description', report.description],
        ['Linked item', report.matchedItemId?.name],
      ]} />
      {!closed && (
        <>
          <h3>Potential matches</h3>
          <Matches state={matches} name="match" selected={values.matchedItemId} empty="No likely matches in the inventory yet."
            onSelect={(id) => setValues({ ...values, matchedItemId: id, status: 'MATCH_FOUND' })} />
          <SelectField label="Status" value={values.status} onChange={set('status')}
            hint="Mark resolved only after recovery is confirmed."
            options={['PENDING', 'MATCH_FOUND', 'RESOLVED', 'REJECTED'].map((s) => ({ value: s, label: label(s) }))} />
          <TextArea label="Message to the user" rows={2} value={values.userMessage} onChange={set('userMessage')} />
          <TextArea label="Internal notes" rows={2} value={values.adminNotes} onChange={set('adminNotes')} />
          <ActionButtons actions={[{ label: 'Save update', run: async () => { await updateLost(report._id, values); onDone(); } }]} />
        </>
      )}
    </>
  );
}

export function FoundReportDetails({ report, onDone }) {
  const duplicates = useAsync(() => foundDuplicates(report._id), [report._id]);
  const [v, setV] = useState({
    existingItemId: '', storageLocation: report.handoverDetails || '', publicDescription: report.description,
    brand: '', privateDetails: '', adminNotes: report.adminNotes || '', reason: '',
  });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const review = (action) => async () => { await reviewFound(report._id, action, v); onDone(); };

  return (
    <>
      <StatusBadge status={report.status} />
      {report.image && <img className="detail-photo" src={report.image} alt="Submitted item" />}
      <Facts rows={[
        ['Submitted by', <Person user={report.userId} phone={report.contactPhone} />],
        ['Category', report.category], ['Colour', report.colour],
        ['Found', `${report.foundLocation}, ${formatDate(report.foundDate)}`],
        ['Possession', POSSESSION_LABELS[report.possessionStatus]], ['Handover details', report.handoverDetails],
        ['Description', report.description], ['Rejection reason', report.rejectionReason], ['Internal notes', report.status !== 'PENDING' && report.adminNotes],
      ]} />
      {report.status === 'PENDING' && (
        <>
          <h3>Duplicate check</h3>
          <Matches state={duplicates} name="dup" selected={v.existingItemId} empty="No similar item in the inventory."
            noneLabel="Not a duplicate: create a new item" onSelect={(existingItemId) => setV({ ...v, existingItemId })} />
          {!v.existingItemId && (
            <>
              <InputField label="Where is the item stored now?" required value={v.storageLocation} onChange={set('storageLocation')} />
              <TextArea label="Public description" rows={2} value={v.publicDescription} onChange={set('publicDescription')} hint="Remove anything only the owner should know." />
              <InputField label="Brand" value={v.brand} onChange={set('brand')} />
              <TextArea label="Private identifying details" rows={2} value={v.privateDetails} onChange={set('privateDetails')} />
            </>
          )}
          <TextArea label="Internal notes" rows={2} value={v.adminNotes} onChange={set('adminNotes')} />
          <TextArea label="Rejection reason (needed only to reject; the user sees it)" rows={2} value={v.reason} onChange={set('reason')} />
          <ActionButtons actions={[
            { label: v.existingItemId ? 'Approve and link to existing item' : 'Approve and publish', variant: 'success', run: review('approve') },
            { label: 'Reject', variant: 'outline-danger', run: review('reject') },
          ]} />
        </>
      )}
    </>
  );
}
