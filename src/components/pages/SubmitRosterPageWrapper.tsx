import { AppProviders } from "../AppProviders";
import { SubmissionForm } from "../SubmissionForm";

export function SubmitRosterPageWrapper() {
  return (
    <AppProviders>
      <SubmissionForm />
    </AppProviders>
  );
}
