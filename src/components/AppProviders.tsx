import { QueryProvider } from "../lib/providers/QueryProvider";
import { AuthProvider } from "../lib/contexts/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import Header from "./Header";
import Footer from "./Footer";
import type { ReactNode } from "react";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <AuthProvider>
        <Header />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
        <Toaster />
      </AuthProvider>
    </QueryProvider>
  );
}
