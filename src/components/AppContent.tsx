import Header from "./Header";
import Footer from "./Footer";
import type { ReactNode } from "react";

interface AppContentProps {
  children?: ReactNode;
}

export function AppContent({ children }: AppContentProps) {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        {children}
      </main>
      <Footer />
    </>
  );
}
