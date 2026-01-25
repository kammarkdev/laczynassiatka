import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../lib/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { supabaseClient } from "../db/supabase.client";

export default function Header() {
  // Use useContext directly to avoid throwing error if context is not available
  const authContext = useContext(AuthContext);
  const user = authContext?.user ?? null;
  const signOut = authContext?.signOut ?? (async () => {});
  const [isAdmin, setIsAdmin] = useState(false);

  console.log('[Header] Rendering with user:', user?.email || 'no user');

  useEffect(() => {
    async function checkAdmin() {
      if (!user) {
        setIsAdmin(false);
        return;
      }
      try {
        const { data, error } = await supabaseClient.rpc("is_admin");
        if (!error && data === true) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch {
        setIsAdmin(false);
      }
    }
    checkAdmin();
  }, [user]);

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
              {isAdmin && (
                <a href="/admin/data" className="font-semibold text-blue-600">
                  Panel Admina
                </a>
              )}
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

