import { useState } from 'react';
import ListPage from '../components/admin/ListPage.jsx';
import Modal from '../components/common/Modal.jsx';

// A list with a "Review" button that opens the detail panel.
export default function ReviewPage({ columns, Details, detailProp, modalTitle, ...list }) {
  const [selected, setSelected] = useState(null);
  const all = [
    ...columns,
    { title: 'Actions', render: (row) => <button type="button" className="btn btn-sm btn-primary" onClick={() => setSelected(row)}>Review</button> },
  ];
  return (
    <ListPage key={list.title} columns={all} {...list}>
      {(reload) => selected && (
        <Modal wide title={modalTitle(selected)} onClose={() => setSelected(null)}>
          <Details {...{ [detailProp]: selected }} onDone={() => { setSelected(null); reload(); }} />
        </Modal>
      )}
    </ListPage>
  );
}
