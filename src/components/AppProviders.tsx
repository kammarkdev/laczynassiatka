import { QueryProvider } from "../lib/providers/QueryProvider";
import { AuthProvider } from "../lib/contexts/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import { AppContent } from "./AppContent";
import type { ReactNode } from "react";

interface AppProvidersProps {
  children?: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <AuthProvider>
        <AppContent>{children}</AppContent>
        <Toaster />
      </AuthProvider>
    </QueryProvider>
  );
}
