import { AdminProviders } from "../AdminProviders";
import { AdminDataManagement } from "../AdminDataManagement";

export function AdminDataManagementWrapper() {
  return (
    <AdminProviders>
      <AdminDataManagement />
    </AdminProviders>
  );
}
