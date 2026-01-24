import { Link } from "astro:transitions/client";
import { FileText, Activity } from "lucide-react";

export default function AdminSidebar() {
  return (
    <aside className="w-64 border-r bg-muted/40 p-4">
      <nav className="space-y-2">
        <Link
          href="/admin/submissions"
          className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted"
        >
          <FileText className="h-4 w-4" />
          Zgłoszenia
        </Link>
        <Link
          href="/admin/ai-logs"
          className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted"
        >
          <Activity className="h-4 w-4" />
          Logi AI
        </Link>
      </nav>
    </aside>
  );
}

