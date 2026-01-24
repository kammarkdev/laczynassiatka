import { QueryProvider } from "../lib/providers/QueryProvider";
import { AuthProvider } from "../lib/contexts/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import type { ReactNode } from "react";

interface AuthProvidersProps {
  children: ReactNode;
}

export function AuthProviders({ children }: AuthProvidersProps) {
  return (
    <QueryProvider>
      <AuthProvider>
        {children}
        <Toaster />
      </AuthProvider>
    </QueryProvider>
  );
}
