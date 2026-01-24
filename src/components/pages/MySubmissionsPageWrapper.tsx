import { AppProviders } from "../AppProviders";
import { MySubmissionsList } from "../MySubmissionsList";

export function MySubmissionsPageWrapper() {
  return (
    <AppProviders>
      <MySubmissionsList />
    </AppProviders>
  );
}
