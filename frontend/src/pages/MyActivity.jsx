import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import Modal from '../components/common/Modal.jsx';
import Button from '../components/common/Button.jsx';
import Facts from '../components/common/Facts.jsx';
import { TextArea } from '../components/common/InputField.jsx';
import ImageUploader from '../components/forms/ImageUploader.jsx';
import { useAsync, useForm, required } from '../utils/hooks.js';
import { myReports, cancelReport } from '../services/reportService.js';
import { myClaims, cancelClaim, respondClaim } from '../services/claimService.js';
import { toFormData } from '../services/api.js';
import { formatDate, POSSESSION_LABELS } from '../utils/format.js';

const TABS = {
  lost: {
    title: 'My Lost Reports',
    load: () => myReports('lost'),
    cancel: (id) => cancelReport('lost', id),
    canCancel: (r) => ['PENDING', 'MATCH_FOUND'].includes(r.status),
    name: (r) => r.itemName,
    sub: (r) => `Last seen at ${r.lastSeenLocation} on ${formatDate(r.lastSeenDate)}`,
    empty: ['You have not reported any lost items.', '/report-lost', 'Report a lost item'],
    details: (r) => [['Category', r.category], ['Description', r.description], ['Colour', r.colour], ['Brand', r.brand], ['Message from admin', r.userMessage]],
  },
  found: {
    title: 'My Found Reports',
    load: () => myReports('found'),
    cancel: (id) => cancelReport('found', id),
    canCancel: (r) => r.status === 'PENDING',
    name: (r) => r.itemName,
    sub: (r) => `Found at ${r.foundLocation} on ${formatDate(r.foundDate)}`,
    empty: ['You have not submitted any found items.', '/report-found', 'Report a found item'],
    details: (r) => [['Category', r.category], ['Description', r.description], ['Item is', POSSESSION_LABELS[r.possessionStatus]], ['Handover details', r.handoverDetails], ['Rejection reason', r.rejectionReason]],
  },
  claims: {
    title: 'My Claims',
    load: myClaims,
    cancel: cancelClaim,
    canCancel: (c) => ['PENDING', 'ADDITIONAL_INFO_REQUIRED'].includes(c.status),
    name: (c) => c.itemId?.name || 'Removed item',
    sub: (c) => `Claimed on ${formatDate(c.createdAt)}`,
    empty: ['You have not claimed any items.', '/items', 'Browse items'],
    details: (c) => [['Your explanation', c.ownershipDescription], ['Identifying details', c.uniqueIdentification], ['Admin asked', c.infoRequest], ['Your reply', c.infoResponse], ['Message from admin', c.decisionMessage], ['Returned on', c.returnedAt && formatDate(c.returnedAt)]],
  },
};

function ReplyForm({ claim, onDone }) {
  const [proof, setProof] = useState(null);
  const form = useForm({ response: '' });
  const send = async (values) => {
    await respondClaim(claim._id, toFormData(values, { proofImage: proof }));
    onDone();
  };
  return (
    <form onSubmit={form.submit(send, (v) => required(v, { response: 'Your reply' }))} noValidate>
      <ErrorMessage message={form.error} />
      <p className="callout">{claim.infoRequest}</p>
      <TextArea label="Your reply" required maxLength={1000} {...form.bind('response')} />
      <ImageUploader label="Additional proof (optional)" file={proof} onChange={setProof} />
      <Button type="submit" busy={form.busy}>Send reply</Button>
    </form>
  );
}

function ActivityList({ tab }) {
  const config = TABS[tab];
  const { data, loading, error, reload } = useAsync(config.load, [tab]);
  const [open, setOpen] = useState(null); // { mode, record }
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!data.results.length) {
    const [text, to, cta] = config.empty;
    return <EmptyState title={text}><Link to={to} className="btn btn-primary">{cta}</Link></EmptyState>;
  }
  const close = () => { setOpen(null); setActionError(''); };
  const refresh = () => { close(); reload(); };
  const confirmCancel = async () => {
    setBusy(true);
    try {
      await config.cancel(open.record._id);
      refresh();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ul className="record-list">
        {data.results.map((record) => (
          <li key={record._id}>
            <div className="record-main">
              <h2>{config.name(record)}</h2>
              <p>{config.sub(record)}</p>
              {record.status === 'APPROVED' && tab === 'claims' && <p className="callout good">{record.decisionMessage}</p>}
              {record.status === 'ADDITIONAL_INFO_REQUIRED' && <p className="callout">The administrator needs more information: {record.infoRequest}</p>}
              {record.status === 'REJECTED' && (record.rejectionReason || record.decisionMessage || record.userMessage) && (
                <p className="callout bad">{record.rejectionReason || record.decisionMessage || record.userMessage}</p>
              )}
              {record.status === 'MATCH_FOUND' && record.matchedItemId && (
                <p className="callout good">Possible match: <Link to={`/items/${record.matchedItemId._id}`}>{record.matchedItemId.name}</Link>. Open it and submit a claim.</p>
              )}
            </div>
            <div className="record-side">
              <StatusBadge status={record.status} />
              <div className="d-flex flex-wrap gap-2">
                {record.status === 'ADDITIONAL_INFO_REQUIRED' && <button type="button" className="btn btn-sm btn-primary" onClick={() => setOpen({ mode: 'reply', record })}>Reply</button>}
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setOpen({ mode: 'view', record })}>View details</button>
                {config.canCancel(record) && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setOpen({ mode: 'cancel', record })}>Cancel</button>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {open?.mode === 'view' && (
        <Modal title={config.name(open.record)} onClose={close}>
          {open.record.image && <img className="detail-photo" src={open.record.image} alt="" />}
          <Facts rows={[...config.details(open.record), ['Submitted', formatDate(open.record.createdAt)]]} />
        </Modal>
      )}
      {open?.mode === 'cancel' && (
        <Modal title="Cancel this submission?" onClose={close}>
          <ErrorMessage message={actionError} />
          <p>&quot;{config.name(open.record)}&quot; will be marked as cancelled.</p>
          <Button variant="danger" busy={busy} onClick={confirmCancel} className="me-2">Yes, cancel it</Button>
          <Button variant="outline-secondary" onClick={close}>Keep it</Button>
        </Modal>
      )}
      {open?.mode === 'reply' && (
        <Modal title="Reply to the administrator" onClose={close}><ReplyForm claim={open.record} onDone={refresh} /></Modal>
      )}
    </>
  );
}

export default function MyActivity() {
  const [params, setParams] = useSearchParams();
  const tab = Object.hasOwn(TABS, params.get('tab')) ? params.get('tab') : 'lost';
  return (
    <div className="container section">
      <h1>My activity</h1>
      <div className="tabs" role="group" aria-label="Choose a list">
        {Object.entries(TABS).map(([key, t]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setParams({ tab: key })}>{t.title}</button>
        ))}
      </div>
      <ActivityList key={tab} tab={tab} />
    </div>
  );
}
