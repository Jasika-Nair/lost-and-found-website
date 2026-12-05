import { useState } from 'react';
import Facts from '../common/Facts.jsx';
import Person from './Person.jsx';
import ActionButtons from './ActionButtons.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { SelectField, TextArea } from '../common/InputField.jsx';
import { useAsync } from '../../utils/hooks.js';
import { claimAction, claimantLostReports, proofUrl } from '../../services/claimService.js';
import { formatDate } from '../../utils/format.js';

export default function ClaimDetails({ claim, onDone }) {
  const item = claim.itemId;
  const lost = useAsync(() => claimantLostReports(claim._id), [claim._id]);
  const [v, setV] = useState({ message: '', adminNotes: claim.adminNotes || '', handoverNotes: '', lostReportId: '' });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const act = (action) => async () => { await claimAction(claim._id, action, v); onDone(); };
  const open = ['PENDING', 'ADDITIONAL_INFO_REQUIRED'].includes(claim.status);
  const approved = claim.status === 'APPROVED';

  return (
    <>
      <StatusBadge status={claim.status} />
      <div className="compare">
        <section>
          <h3>Claimant says</h3>
          <Facts rows={[
            ['Claimant', <Person user={claim.userId} phone={claim.contactPhone} />],
            ['Why it is theirs', claim.ownershipDescription],
            ['Identifying details', claim.uniqueIdentification],
            ['You asked', claim.infoRequest],
            ['Their reply', claim.infoResponse],
          ]} />
        </section>
        <section className="private">
          <h3>Our record (private)</h3>
          <Facts rows={[
            ['Item', item?.name], ['Colour', item?.colour], ['Brand', item?.brand],
            ['Found', item && `${item.foundLocation}, ${formatDate(item.foundDate)}`],
            ['Stored at', item?.storageLocation],
            ['Private details', item?.privateDetails || 'None recorded'],
          ]} />
        </section>
      </div>
      <h3 className="mt-3">Proof of ownership</h3>
      {claim.proofImage
        ? <a href={proofUrl(claim._id)} target="_blank" rel="noopener"><img className="detail-photo" src={proofUrl(claim._id)} alt="Ownership proof" /></a>
        : <p className="muted-text">No proof uploaded.</p>}

      {(open || approved) && (
        <>
          <TextArea label="Message to the claimant" rows={2} value={v.message} onChange={set('message')}
            hint={approved ? 'Needed only if you revoke the approval.' : 'Question, collection instructions or rejection reason.'} />
          <TextArea label="Internal notes" rows={2} value={v.adminNotes} onChange={set('adminNotes')} />
          {approved && (
            <div className="handover">
              <h3>Confirm handover</h3>
              <p>Check the claimant&apos;s college ID before handing over the item.</p>
              {lost.data?.results.length > 0 && (
                <SelectField label="Resolve their lost report" placeholder="None" value={v.lostReportId} onChange={set('lostReportId')}
                  options={lost.data.results.map((r) => ({ value: r._id, label: `${r.itemName} (${formatDate(r.lastSeenDate)})` }))} />
              )}
              <TextArea label="Handover notes" rows={2} value={v.handoverNotes} onChange={set('handoverNotes')} />
            </div>
          )}
          <ActionButtons actions={[
            { label: 'Approve claim', variant: 'success', show: open, run: act('approve') },
            { label: 'Request more info', variant: 'outline-primary', show: open, run: act('request-info') },
            { label: 'Confirm handover', variant: 'success', show: approved, run: act('complete') },
            { label: approved ? 'Revoke and reject' : 'Reject claim', variant: 'outline-danger', run: act('reject') },
          ]} />
        </>
      )}
      {!open && !approved && <Facts rows={[['Message sent', claim.decisionMessage], ['Internal notes', claim.adminNotes], ['Returned on', claim.returnedAt && formatDate(claim.returnedAt)]]} />}
    </>
  );
}
