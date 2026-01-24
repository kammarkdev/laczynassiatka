# Plan implementacji widoku Rejestracja

## 1. Przegląd

Widok rejestracji (`/signup`) umożliwia nowym użytkownikom założenie konta w systemie. Używa Supabase Auth bezpośrednio przez Supabase JS SDK.

**Mapowanie do historyjek użytkownika**: US-006

## 2. Routing widoku

- **Ścieżka**: `/signup`
- **Plik**: `src/pages/signup.astro`
- **Layout**: `AuthLayout`
- **Prerender**: `true`

## 3. Struktura komponentów

```
signup.astro (Astro page)
├── AuthLayout
└── SignupForm (React component)
    ├── Input (email)
    ├── Input (password)
    ├── Input (confirm password)
    └── Button (submit)
```

## 4. Szczegóły komponentów

### SignupForm

- **Opis komponentu**: React component z formularzem rejestracji. Używa React Hook Form z Zod validation. Sprawdza siłę hasła i potwierdzenie hasła.

- **Główne elementy**: 
  - Shadcn/ui `Form` component
  - Pole email
  - Pole hasło z wskaźnikiem siły
  - Pole potwierdzenie hasła
  - Informacja o wymaganiach hasła
  - Przycisk submit
  - Link do strony logowania
  - Wyświetlanie błędów

- **Obsługiwane interakcje**: 
  - Submit formularza → rejestracja przez Supabase Auth
  - Real-time validation
  - Sprawdzanie zgodności haseł

- **Obsługiwana walidacja**: 
  - Email: wymagane, format email
  - Hasło: wymagane, min 6 znaków, sprawdzenie siły
  - Potwierdzenie hasła: wymagane, zgodność z hasłem

- **Typy**: 
  - Form schema (Zod):
    ```typescript
    const signupSchema = z.object({
      email: z.string().email('Nieprawidłowy adres email'),
      password: z.string().min(6, 'Hasło musi mieć minimum 6 znaków'),
      confirmPassword: z.string(),
    }).refine((data) => data.password === data.confirmPassword, {
      message: 'Hasła nie są zgodne',
      path: ['confirmPassword'],
    });
    ```

- **Props**: Brak

## 5. Typy

```typescript
interface SignupFormData {
  email: string;
  password: string;
  confirmPassword: string;
}
```

## 6. Zarządzanie stanem

- React Hook Form z Zod
- Stan lokalny: `isLoading`, `error`

## 7. Integracja API

### Supabase Auth

- **Metoda**: `supabase.auth.signUp()`
- **Funkcja**: 
  ```typescript
  export async function signupUser(
    supabase: SupabaseClient,
    email: string,
    password: string
  ): Promise<{ error: Error | null }> {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { error };
  }
  ```

## 8. Interakcje użytkownika

- Submit → rejestracja → komunikat sukcesu → przekierowanie do `/login`
- Real-time validation

## 9. Warunki i walidacja

- Email: wymagane, format
- Hasło: wymagane, min 6 znaków
- Potwierdzenie: zgodność z hasłem

## 10. Obsługa błędów

- Mapowanie błędów Supabase na polskie komunikaty
- Toast notifications

## 11. Kroki implementacji

1. Utworzenie funkcji `signupUser` w `src/lib/auth/signup.ts`
2. Utworzenie komponentu `SignupForm`
3. Utworzenie strony `signup.astro`
4. Dodanie dostępności
5. Testowanie

