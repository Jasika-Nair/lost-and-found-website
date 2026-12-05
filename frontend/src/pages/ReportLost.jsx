import FormPage from './FormPage.jsx';
import LostItemForm from '../components/forms/LostItemForm.jsx';

export default function ReportLost() {
  return (
    <FormPage key="lost" title="Report a lost item" intro="Tell us what is missing. Fields marked * are required." tab="lost" doneText="Your report is pending review. We will contact you if a matching item turns up.">
      {(done) => <LostItemForm onDone={done} />}
    </FormPage>
  );
}
