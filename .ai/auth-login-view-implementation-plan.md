# Plan implementacji widoku Logowanie

## 1. Przegląd

Widok logowania (`/login`) umożliwia zalogowanie się użytkownika do systemu w celu uzyskania dostępu do funkcji personalizacji (ulubione kluby, zgłaszanie składów). Używa Supabase Auth bezpośrednio przez Supabase JS SDK.

**Mapowanie do historyjek użytkownika**: US-007

## 2. Routing widoku

- **Ścieżka**: `/login`
- **Plik**: `src/pages/login.astro`
- **Layout**: `AuthLayout` (uproszczony layout dla stron autentykacji)
- **Prerender**: `true` (statyczna strona)

## 3. Struktura komponentów

```
login.astro (Astro page)
├── AuthLayout
│   ├── Header (uproszczony)
│   └── Footer
└── LoginForm (React component)
    ├── Input (email)
    ├── Input (password)
    ├── Checkbox (remember me)
    └── Button (submit)
```

## 4. Szczegóły komponentów

### login.astro

- **Opis komponentu**: Strona Astro renderująca layout autentykacji i formularz logowania.

- **Główne elementy**: 
  - Import `AuthLayout`
  - Import `LoginForm` (React component)
  - Pobranie `returnUrl` z query params (opcjonalnie)
  - Renderowanie `LoginForm`

- **Obsługiwane interakcje**: Brak

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props dla `LoginForm`: `{ returnUrl?: string }`

### LoginForm

- **Opis komponentu**: React component z formularzem logowania. Używa React Hook Form z Zod validation. Integruje się z Supabase Auth.

- **Główne elementy**: 
  - Shadcn/ui `Form` component
  - Pole email (`Input`)
  - Pole hasło (`Input` z type="password")
  - Checkbox "Zapamiętaj mnie"
  - Przycisk submit
  - Link do strony rejestracji
  - Link do resetowania hasła (opcjonalnie)
  - Wyświetlanie błędów walidacji i błędów Supabase

- **Obsługiwane interakcje**: 
  - Submit formularza → logowanie przez Supabase Auth
  - Real-time validation przez Zod
  - Przekierowanie po udanym logowaniu

- **Obsługiwana walidacja**: 
  - Email: wymagane, format email
  - Hasło: wymagane, min 6 znaków
  - Mapowanie błędów Supabase na polskie komunikaty

- **Typy**: 
  - Form schema (Zod):
    ```typescript
    const loginSchema = z.object({
      email: z.string().email('Nieprawidłowy adres email'),
      password: z.string().min(6, 'Hasło musi mieć minimum 6 znaków'),
      rememberMe: z.boolean().optional(),
    });
    ```

- **Props**: 
  ```typescript
  interface LoginFormProps {
    returnUrl?: string;
  }
  ```

## 5. Typy

### Form Types

```typescript
interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}
```

### Supabase Auth Types

- Używa typów z `@supabase/supabase-js`
- `AuthResponse` z `supabase.auth.signInWithPassword()`

## 6. Zarządzanie stanem

### React Hook Form

- **Form state**: `useForm<LoginFormData>()`
- **Validation**: Zod schema z `@hookform/resolvers/zod`
- **Error handling**: Wyświetlanie błędów walidacji i błędów Supabase

### Stan lokalny

- `isLoading`: boolean (podczas logowania)
- `error`: string | null (błąd logowania)

### Supabase Client

- Używa `useSupabaseClient()` hook z React Context
- Wywołanie: `supabase.auth.signInWithPassword({ email, password })`

## 7. Integracja API

### Supabase Auth

- **Metoda**: `supabase.auth.signInWithPassword()`
- **Nie używa REST API**, bezpośrednio Supabase JS SDK

### Funkcja logowania

```typescript
// src/lib/auth/login.ts
export async function loginUser(
  supabase: SupabaseClient,
  email: string,
  password: string
): Promise<{ error: Error | null }> {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { error };
}
```

## 8. Interakcje użytkownika

### Submit formularza

- **Akcja**: Kliknięcie przycisku "Zaloguj się"
- **Rezultat**: 
  - Walidacja formularza
  - Wywołanie `supabase.auth.signInWithPassword()`
  - Przekierowanie na `returnUrl` lub stronę główną
  - Toast notification po sukcesie

### Real-time validation

- **Akcja**: Wpisywanie w pola formularza
- **Rezultat**: Wyświetlanie błędów walidacji w czasie rzeczywistym

### Link do rejestracji

- **Akcja**: Kliknięcie w "Zarejestruj się"
- **Rezultat**: Nawigacja do `/signup?returnUrl={returnUrl}`

## 9. Warunki i walidacja

### Walidacja formularza

- **Email**: 
  - Wymagane
  - Format email (Zod: `.email()`)
- **Hasło**: 
  - Wymagane
  - Minimum 6 znaków (Zod: `.min(6)`)

### Mapowanie błędów Supabase

- `Invalid login credentials` → "Nieprawidłowy email lub hasło"
- `Email not confirmed` → "Potwierdź adres email"
- Inne błędy → Ogólny komunikat błędu

### Sprawdzenie autentykacji

- **Warunek**: Jeśli użytkownik już zalogowany
- **Obsługa**: Przekierowanie na stronę główną lub `returnUrl`

## 10. Obsługa błędów

### Błędy walidacji

- **Wyświetlanie**: Inline errors pod polami formularza
- **Styling**: Czerwone obramowanie pól z błędami

### Błędy Supabase Auth

- **Wyświetlanie**: Toast notification lub komunikat nad formularzem
- **Mapowanie**: Polskie komunikaty błędów

### Edge cases

- **Brak połączenia**: Komunikat "Brak połączenia z serwerem"
- **Timeout**: Komunikat "Przekroczono czas oczekiwania"

## 11. Kroki implementacji

1. **Utworzenie funkcji auth**:
   - Utwórz `src/lib/auth/login.ts` z funkcją `loginUser`

2. **Utworzenie komponentu `LoginForm`**:
   - Utwórz `src/components/LoginForm.tsx`
   - Zaimplementuj React Hook Form z Zod
   - Zintegruj z Supabase Auth
   - Dodaj obsługę błędów

3. **Utworzenie layoutu `AuthLayout`**:
   - Utwórz `src/layouts/AuthLayout.astro`
   - Uproszczony layout bez pełnego menu

4. **Utworzenie strony Astro `login.astro`**:
   - Utwórz `src/pages/login.astro`
   - Pobierz `returnUrl` z query params
   - Renderuj `AuthLayout` z `LoginForm`

5. **Dodanie dostępności**:
   - Dodaj aria-labels dla pól formularza
   - Dodaj aria-describedby dla błędów
   - Przetestuj z screen readerem

6. **Testowanie**:
   - Przetestuj logowanie z poprawnymi danymi
   - Przetestuj walidację formularza
   - Przetestuj obsługę błędów Supabase
   - Przetestuj przekierowanie po logowaniu

