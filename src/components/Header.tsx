import { useContext } from "react";
import { AuthContext } from "../lib/contexts/AuthContext";
import { Button } from "@/components/ui/button";

export default function Header() {
  // Use useContext directly to avoid throwing error if context is not available
  const authContext = useContext(AuthContext);
  const user = authContext?.user ?? null;
  const signOut = authContext?.signOut ?? (async () => {});

  console.log('[Header] Rendering with user:', user?.email || 'no user');

  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <a href="/" className="text-xl font-bold">
          Volleyball Teams KB
        </a>
        <nav className="flex items-center gap-4">
          <a href="/">Ligi</a>
          {user ? (
            <>
              <a href="/favorites">Ulubione</a>
              <a href="/submit-roster">Zgłoś skład</a>
              <a href="/my-submissions">Moje zgłoszenia</a>
              <Button variant="ghost" size="sm" onClick={signOut}>
                Wyloguj
              </Button>
            </>
          ) : (
            <>
              <a href="/login">Zaloguj</a>
              <a href="/signup">Zarejestruj</a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

