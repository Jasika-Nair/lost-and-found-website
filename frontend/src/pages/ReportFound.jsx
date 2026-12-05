import FormPage from './FormPage.jsx';
import FoundItemForm from '../components/forms/FoundItemForm.jsx';

export default function ReportFound() {
  return (
    <FormPage key="found" title="Report a found item" intro="Thank you for helping. An administrator checks every report before it is listed." tab="found" doneText="Your report is waiting for administrator approval.">
      {(done) => <FoundItemForm onDone={done} />}
    </FormPage>
  );
}
