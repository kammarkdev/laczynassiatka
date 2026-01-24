# Backup plików przed implementacją Opcji 1 - @supabase/ssr

Data: 2026-01-24
Cel: Naprawa problemu z synchronizacją sesji po logowaniu

## Zmodyfikowane pliki

### 1. src/middleware/index.ts (PRZED)
```typescript
import { createClient } from "@supabase/supabase-js";
import { defineMiddleware } from "astro:middleware";

import type { Database } from "../db/database.types.ts";

/**
 * Inject a request-scoped Supabase client into `context.locals`.
 *
 * We forward the incoming `Authorization` header (if present) so that:
 * - RLS policies apply per-user
 * - `supabase.auth.getUser()` works in API routes
 */
export const onRequest = defineMiddleware((context, next) => {
  const supabaseUrl = import.meta.env.SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.SUPABASE_KEY;

  const authHeader = context.request.headers.get("authorization");

  const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    global: authHeader ? { headers: { Authorization: authHeader } } : undefined,
  });

  context.locals.supabase = supabase;
  return next();
});
```

### 2. src/db/supabase.client.ts (PRZED)
```typescript
import { createClient } from "@supabase/supabase-js";

import type { Database } from "../db/database.types.ts";
import type { SupabaseClient as SbSupabaseClient } from "@supabase/supabase-js";

// Use PUBLIC_ prefix for client-side access, fallback to non-prefixed for server-side
// For local development, use default local Supabase values
const supabaseUrl =
  import.meta.env.PUBLIC_SUPABASE_URL ||
  import.meta.env.SUPABASE_URL ||
  "http://127.0.0.1:54321";

// Default anon key for local Supabase development
// This is the standard anon key used by Supabase CLI for local development
const supabaseAnonKey =
  import.meta.env.PUBLIC_SUPABASE_KEY ||
  import.meta.env.SUPABASE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";

// Create client with fallback values to prevent errors during hydration
export const supabaseClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: typeof window !== "undefined",
    autoRefreshToken: typeof window !== "undefined",
  },
});// preferred supabase client type for the app (see .cursor/rules/backend.mdc)
export type SupabaseClient = SbSupabaseClient<Database>;
```

### 3. src/lib/contexts/AuthContext.tsx (PRZED)
```typescript
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabaseClient } from "../../db/supabase.client.ts";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabaseClient.auth.signOut();
  };

  return <AuthContext.Provider value={{ user, loading, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
```

### 4. src/layouts/Layout.astro (PRZED)
```astro
---
import "../styles/global.css";

interface Props {
  title?: string;
}

const { title = "10x Astro Starter" } = Astro.props;
---

<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="generator" content={Astro.generator} />
    <title>{title}</title>
  </head>
  <body>
    <slot />
  </body>
</html>

<style>
  html,
  body {
    margin: 0;
    width: 100%;
    height: 100%;
  }
</style>
```

### 5. src/components/LoginForm.tsx (fragment onSubmit PRZED)
```typescript
  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const { error } = await supabaseClient.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        let message = "Wystąpił błąd podczas logowania";
        if (error.message.includes("Invalid login credentials")) {
          message = "Nieprawidłowy email lub hasło";
        } else if (error.message.includes("Email not confirmed")) {
          message = "Potwierdź adres email";
        }
        toast.error(message);
        return;
      }

      toast.success("Zalogowano pomyślnie");
      window.location.href = returnUrl || "/";
    } catch (error) {
      toast.error("Wystąpił błąd podczas logowania");
    } finally {
      setIsLoading(false);
    }
  };
```

### 6. src/env.d.ts (PRZED)
```typescript
/// <reference types="astro/client" />

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./db/database.types.ts";

declare global {
  namespace App {
    interface Locals {
      supabase: SupabaseClient<Database>;
    }
  }
}

interface ImportMetaEnv {
  readonly SUPABASE_URL: string;
  readonly SUPABASE_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

## Nowe pliki
- src/db/supabase.server.ts (nowy plik)

## Zmiany w package.json
Dodano: `@supabase/ssr` (najnowsza wersja)

## Instrukcje rollbacku

W przypadku problemów, przywróć powyższe pliki do ich oryginalnego stanu i odinstaluj `@supabase/ssr`:

```bash
npm uninstall @supabase/ssr
```

Następnie skopiuj zawartość plików z sekcji "PRZED" powyżej.
