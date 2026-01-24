# Plan implementacji widoku Lista klubów w lidze

## 1. Przegląd

Widok listy klubów w lidze (`/leagues/[league_id]`) wyświetla alfabetycznie posortowaną listę klubów w wybranej lidze dla aktualnego sezonu. Umożliwia użytkownikowi wybór klubu do przeglądania składu. Widok jest publiczny i nie wymaga autentykacji.

**Mapowanie do historyjek użytkownika**: US-002

## 2. Routing widoku

- **Ścieżka**: `/leagues/[league_id]`
- **Plik**: `src/pages/leagues/[league_id].astro`
- **Layout**: `MainLayout` (z `Header` i `Footer`)
- **Prerender**: `false` (dynamic routing z parametrem)

## 3. Struktura komponentów

```
[league_id].astro (Astro page)
├── MainLayout
│   ├── Header
│   └── Footer
├── Breadcrumbs
└── ClubsList (React component)
    ├── ClubCard[] (React component)
    └── EmptyState (React component)
```

## 4. Szczegóły komponentów

### [league_id].astro

- **Opis komponentu**: Strona Astro z dynamicznym routingiem, która pobiera `league_id` z URL i przekazuje go do komponentu React. Pobiera również aktualny sezon.

- **Główne elementy**: 
  - Import `MainLayout`
  - Import `Breadcrumbs`
  - Import `ClubsList` (React component)
  - Pobranie `league_id` z `Astro.params`
  - Pobranie `season` z query params lub aktualny sezon
  - Renderowanie `Breadcrumbs` i `ClubsList`

- **Obsługiwane interakcje**: Brak (statyczna strona Astro)

- **Obsługiwana walidacja**: 
  - Sprawdzenie czy `league_id` jest poprawnym UUID
  - Sprawdzenie czy `season` jest poprawnym formatem (jeśli podany w query)

- **Typy**: 
  - Props dla `ClubsList`: `{ leagueId: string; season: string }`
  - Props dla `Breadcrumbs`: `{ items: BreadcrumbItem[] }`

- **Props**: 
  ```typescript
  interface PageProps {
    league_id: string;
  }
  ```

### Breadcrumbs

- **Opis komponentu**: Komponent nawigacji breadcrumbs wyświetlający ścieżkę: Strona główna → [Nazwa ligi]. Na mobile wyświetla tylko ostatni poziom z przyciskiem "Wstecz".

- **Główne elementy**: 
  - Link do strony głównej
  - Separator (ikona)
  - Nazwa ligi (z danych ligi)
  - Responsywność: na mobile przycisk "Wstecz"

- **Obsługiwane interakcje**: 
  - Kliknięcie w link → nawigacja do poprzedniego poziomu
  - Przycisk "Wstecz" na mobile → `window.history.back()`

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ items: BreadcrumbItem[] }`
  ```typescript
  interface BreadcrumbItem {
    label: string;
    href: string;
  }
  ```

- **Props**: 
  ```typescript
  interface BreadcrumbsProps {
    items: BreadcrumbItem[];
  }
  ```

### ClubsList

- **Opis komponentu**: React component wyświetlający listę klubów w lidze. Używa React Query do pobierania danych. Obsługuje stany ładowania, pusty stan i sortowanie alfabetyczne.

- **Główne elementy**: 
  - `useQuery` z React Query do pobrania ligi i klubów
  - Nagłówek z nazwą ligi i sezonem
  - `ClubCard[]` - karty klubów
  - `EmptyState` - gdy brak klubów
  - `Skeleton` components podczas ładowania
  - Responsywny layout (grid na desktop, lista na mobile)

- **Obsługiwane interakcje**: 
  - Kliknięcie w `ClubCard` → przekierowanie do `/clubs/[club_id]`

- **Obsługiwana walidacja**: 
  - Sprawdzenie czy `league_id` jest poprawnym UUID
  - Sprawdzenie czy `season` jest poprawnym formatem
  - Obsługa błędów API (404, 500)

- **Typy**: 
  - Props: `{ leagueId: string; season: string }`
  - DTO: `LeagueClubsInSeasonResponseDto`, `LeagueClubInSeasonDto`
  - ViewModel: `ClubViewModel` (opcjonalnie)

- **Props**: 
  ```typescript
  interface ClubsListProps {
    leagueId: string;
    season: string;
  }
  ```

### ClubCard

- **Opis komponentu**: React component wyświetlający pojedynczą kartę klubu z nazwą, miastem, flagą kraju i opcjonalnie logo. Klikalna karta przekierowująca do widoku składu klubu.

- **Główne elementy**: 
  - `CountryFlag` component
  - Nazwa klubu (`club.name`)
  - Miasto (`club.city`)
  - Logo klubu (`club.logo_url`) - opcjonalnie
  - Link do `/clubs/[club_id]?season={season}`
  - Hover effects (Tailwind)

- **Obsługiwane interakcje**: 
  - Kliknięcie → nawigacja do `/clubs/[club_id]?season={season}`
  - Keyboard navigation (Enter/Space)

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ club: LeagueClubInSeasonDto; season: string }`

- **Props**: 
  ```typescript
  interface ClubCardProps {
    club: LeagueClubInSeasonDto;
    season: string;
  }
  ```

### EmptyState

- **Opis komponentu**: Komponent wyświetlający komunikat gdy brak klubów w lidze dla sezonu.

- **Główne elementy**: 
  - Ikona (Lucide icons)
  - Tytuł: "Brak klubów w lidze"
  - Opis: "Nie znaleziono klubów w lidze {leagueName} dla sezonu {season}"
  - Opcjonalnie: CTA do wyboru innego sezonu

- **Obsługiwane interakcje**: Brak

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ leagueName: string; season: string }`

- **Props**: 
  ```typescript
  interface EmptyStateProps {
    leagueName: string;
    season: string;
  }
  ```

## 5. Typy

### DTO (z `src/types.ts`)

- `LeagueClubsInSeasonResponseDto`: 
  ```typescript
  {
    league_id: string;
    season: string;
    clubs: LeagueClubInSeasonDto[];
  }
  ```

- `LeagueClubInSeasonDto`: 
  ```typescript
  {
    club_id: string;
    name: string;
    country_code: string;
    city: string;
    logo_url: string | null;
  }
  ```

- `GetLeagueResponseDto`: 
  ```typescript
  {
    id: string;
    name: string;
    country_code: string;
  }
  ```

### ViewModel (opcjonalnie)

- `ClubViewModel`: 
  ```typescript
  {
    id: string;
    name: string;
    countryCode: string;
    city: string;
    logoUrl: string | null;
  }
  ```

## 6. Zarządzanie stanem

### React Query

- **Query key dla ligi**: `['league', leagueId]`
- **Query function**: `fetchLeague(leagueId)` → `GetLeagueResponseDto`
- **Query key dla klubów**: `['league-clubs', leagueId, season]`
- **Query function**: `fetchLeagueClubs(leagueId, season)` → `LeagueClubsInSeasonResponseDto`
- **Cache time**: 5min (dane dynamiczne)
- **Stale time**: 5min

### Custom Hooks

```typescript
function useLeague(leagueId: string) {
  return useQuery({
    queryKey: ['league', leagueId],
    queryFn: () => fetchLeague(leagueId),
    staleTime: 300000, // 5min
  });
}

function useLeagueClubs(leagueId: string, season: string) {
  return useQuery({
    queryKey: ['league-clubs', leagueId, season],
    queryFn: () => fetchLeagueClubs(leagueId, season),
    staleTime: 300000,
    enabled: !!leagueId && !!season,
  });
}
```

### Stan lokalny

- `sortedClubs`: `LeagueClubInSeasonDto[]` (sortowanie alfabetyczne według `name`)

## 7. Integracja API

### Endpoint 1: Pobranie ligi

- **URL**: `GET /api/v1/leagues/{league_id}`
- **Metoda**: GET
- **Auth**: Nie wymagana

### Endpoint 2: Pobranie klubów w lidze

- **URL**: `GET /api/v1/leagues/{league_id}/clubs?season={season}`
- **Metoda**: GET
- **Auth**: Nie wymagana

### Request

- **Path params**: `league_id` (uuid)
- **Query params**: `season` (string, format: YYYY/YYYY+1, wymagane)

### Response

- **200 OK**: `LeagueClubsInSeasonResponseDto`
- **400 Bad Request**: Niepoprawny format sezonu lub UUID
- **404 Not Found**: Liga nie istnieje
- **500 Internal Server Error**: Błąd serwera

### Funkcje API Client

```typescript
// src/lib/api/leagues.ts
export async function fetchLeague(leagueId: string): Promise<GetLeagueResponseDto> {
  const response = await fetch(`/api/v1/leagues/${leagueId}`);
  if (!response.ok) {
    throw new Error('Failed to fetch league');
  }
  return response.json();
}

export async function fetchLeagueClubs(
  leagueId: string,
  season: string
): Promise<LeagueClubsInSeasonResponseDto> {
  const response = await fetch(
    `/api/v1/leagues/${leagueId}/clubs?season=${encodeURIComponent(season)}`
  );
  if (!response.ok) {
    throw new Error('Failed to fetch clubs');
  }
  return response.json();
}
```

## 8. Interakcje użytkownika

### Kliknięcie w kartę klubu

- **Akcja**: Kliknięcie w `ClubCard`
- **Rezultat**: Przekierowanie do `/clubs/[club_id]?season={season}`
- **Implementacja**: 
  ```typescript
  <Link href={`/clubs/${club.club_id}?season=${season}`}>
    <ClubCard club={club} season={season} />
  </Link>
  ```

### Keyboard navigation

- **Akcja**: Naciśnięcie Enter/Space na `ClubCard` (gdy fokus)
- **Rezultat**: Taki sam jak kliknięcie
- **Implementacja**: Użyj `<Link>` z Shadcn/ui

### Breadcrumbs navigation

- **Akcja**: Kliknięcie w "Strona główna" w breadcrumbs
- **Rezultat**: Przekierowanie do `/`
- **Akcja**: Przycisk "Wstecz" na mobile
- **Rezultat**: `window.history.back()`

## 9. Warunki i walidacja

### Walidacja parametrów URL

- **Warunek**: `league_id` musi być poprawnym UUID
- **Weryfikacja**: W `[league_id].astro` przed renderowaniem
- **Obsługa błędu**: Przekierowanie na 404 lub wyświetlenie komunikatu błędu

### Walidacja sezonu

- **Warunek**: `season` musi być w formacie `YYYY/YYYY+1`
- **Weryfikacja**: W `fetchLeagueClubs` przed wywołaniem API
- **Obsługa błędu**: Fallback do aktualnego sezonu lub komunikat błędu

### Sprawdzenie dostępności danych

- **Warunek**: Sprawdzenie czy `clubs.length > 0`
- **Obsługa**: Wyświetlenie `EmptyState` gdy brak klubów

### Obsługa błędów API

- **400 Bad Request**: Niepoprawny format → komunikat błędu
- **404 Not Found**: Liga nie istnieje → przekierowanie na 404 lub komunikat
- **500 Internal Server Error**: Błąd serwera → komunikat błędu z możliwością odświeżenia

## 10. Obsługa błędów

### Błędy API

- **Toast notification** dla błędów API
- **Fallback UI**: Wyświetlenie `EmptyState` z komunikatem błędu
- **Retry mechanism**: Przycisk "Spróbuj ponownie" w `EmptyState`

### Błędy React

- **Error Boundary**: Globalny error boundary
- **Fallback**: Komunikat błędu z możliwością odświeżenia strony

### Edge cases

- **Brak klubów w sezonie**: Wyświetlenie `EmptyState`
- **Liga nie istnieje**: Przekierowanie na 404
- **Brak logo klubu**: Fallback do ikony domyślnej lub tekstu
- **Brak miasta**: Ukrycie pola miasta lub wyświetlenie "—"

## 11. Kroki implementacji

1. **Utworzenie funkcji API client**:
   - Dodaj `fetchLeague` do `src/lib/api/leagues.ts`
   - Dodaj `fetchLeagueClubs` do `src/lib/api/leagues.ts`

2. **Utworzenie komponentu `Breadcrumbs`**:
   - Utwórz `src/components/Breadcrumbs.tsx` (reusable component)
   - Zaimplementuj responsywność (mobile: przycisk "Wstecz")
   - Użyj Shadcn/ui Breadcrumb component

3. **Utworzenie komponentu `ClubsList`**:
   - Utwórz `src/components/ClubsList.tsx` (React component)
   - Zaimplementuj `useQuery` do pobrania ligi i klubów
   - Zaimplementuj sortowanie alfabetyczne według `name`
   - Dodaj loading state z Skeleton components
   - Dodaj error handling

4. **Utworzenie komponentu `ClubCard`**:
   - Utwórz `src/components/ClubCard.tsx`
   - Zaimplementuj link do `/clubs/[club_id]`
   - Dodaj styling z Tailwind (hover effects)
   - Dodaj dostępność (aria-labels, keyboard navigation)
   - Obsłuż brak logo (fallback)

5. **Utworzenie strony Astro `[league_id].astro`**:
   - Utwórz `src/pages/leagues/[league_id].astro`
   - Pobierz `league_id` z `Astro.params`
   - Pobierz `season` z query params lub aktualny sezon
   - Waliduj UUID `league_id`
   - Renderuj `MainLayout` z `Breadcrumbs` i `ClubsList`

6. **Dodanie responsywności**:
   - Zaimplementuj grid layout dla desktop (grid-cols-2 lub grid-cols-3)
   - Zaimplementuj listę dla mobile (flex-col)
   - Przetestuj na różnych rozmiarach ekranów

7. **Dodanie dostępności**:
   - Dodaj aria-labels dla kart klubów
   - Zaimplementuj keyboard navigation
   - Przetestuj z screen readerem

8. **Dodanie loading states**:
   - Zaimplementuj Skeleton components dla listy klubów
   - Dodaj minimum display time (200ms)

9. **Testowanie**:
   - Przetestuj pobieranie klubów dla różnych lig i sezonów
   - Przetestuj obsługę błędów API (404, 500)
   - Przetestuj walidację UUID
   - Przetestuj responsywność
   - Przetestuj dostępność

