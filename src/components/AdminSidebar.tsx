import { FileText, Database } from "lucide-react";

export default function AdminSidebar() {
  return (
    <aside className="w-64 border-r bg-muted/40 p-4">
      <nav className="space-y-2">
        <a
          href="/admin/submissions"
          className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted"
        >
          <FileText className="h-4 w-4" />
          Zgłoszenia
        </a>
        <a
          href="/admin/data"
          className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted"
        >
          <Database className="h-4 w-4" />
          Zarządzanie danymi
        </a>
      </nav>
    </aside>
  );
}

