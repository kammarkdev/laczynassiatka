import { AdminProviders } from "../AdminProviders";
import { AdminSubmissionsList } from "../AdminSubmissionsList";

export function AdminSubmissionsListWrapper() {
  return (
    <AdminProviders>
      <AdminSubmissionsList />
    </AdminProviders>
  );
}
