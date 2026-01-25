import { QueryProvider } from "../lib/providers/QueryProvider";
import { AuthProvider } from "../lib/contexts/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import Header from "./Header";
import Footer from "./Footer";
import { AdminLayoutContent } from "./AdminLayoutContent";
import type { ReactNode } from "react";

interface AdminProvidersProps {
  children: ReactNode;
}

export function AdminProviders({ children }: AdminProvidersProps) {
  return (
    <QueryProvider>
      <AuthProvider>
        <Header />
        <AdminLayoutContent>
          {children}
        </AdminLayoutContent>
        <Footer />
        <Toaster />
      </AuthProvider>
    </QueryProvider>
  );
}
