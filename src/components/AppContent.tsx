import Header from "./Header";
import Footer from "./Footer";
import { HomePage } from "./HomePage";

export function AppContent() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <HomePage />
      </main>
      <Footer />
    </>
  );
}
