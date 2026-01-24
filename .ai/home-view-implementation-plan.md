# Plan implementacji widoku Strona główna

## 1. Przegląd

Strona główna (`/`) to punkt wejścia do aplikacji, który wyświetla dostępne ligi w aktualnym sezonie, pogrupowane według krajów. Umożliwia użytkownikowi wybór ligi do przeglądania klubów. Widok jest w pełni publiczny i nie wymaga autentykacji.

**Mapowanie do historyjek użytkownika**: US-001

## 2. Routing widoku

- **Ścieżka**: `/`
- **Plik**: `src/pages/index.astro`
- **Layout**: `MainLayout` (z `Header` i `Footer`)
- **Prerender**: `true` (możliwe, jeśli dane są statyczne lub SSR)

## 3. Struktura komponentów

```
index.astro (Astro page)
├── MainLayout
│   ├── Header
│   └── Footer
└── LeaguesGrid (React component)
    ├── CountrySection[] (React component)
    │   └── LeagueCard[] (React component)
    └── EmptyState (React component)
```

## 4. Szczegóły komponentów

### index.astro

- **Opis komponentu**: Główna strona Astro, która renderuje layout i komponent siatki lig. Pobiera aktualny sezon i przekazuje go do komponentu React.

- **Główne elementy**: 
  - Import `MainLayout`
  - Import `LeaguesGrid` (React component)
  - Pobranie aktualnego sezonu (najnowszy sezon z API lub z props)
  - Renderowanie `LeaguesGrid` z prop `season`

- **Obsługiwane interakcje**: Brak (statyczna strona Astro)

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props dla `LeaguesGrid`: `{ season: string }`

- **Props**: Brak (strona główna)

### LeaguesGrid

- **Opis komponentu**: React component wyświetlający siatkę lig pogrupowanych według krajów. Używa React Query do pobierania danych z API. Obsługuje stany ładowania i pusty stan.

- **Główne elementy**: 
  - `useQuery` z React Query do pobrania lig
  - `CountrySection[]` - sekcje dla każdego kraju
  - `EmptyState` - gdy brak lig
  - `Skeleton` components podczas ładowania
  - Responsywny grid layout (Tailwind)

- **Obsługiwane interakcje**: 
  - Kliknięcie w `LeagueCard` → przekierowanie do `/leagues/[league_id]`

- **Obsługiwana walidacja**: 
  - Sprawdzenie czy `season` jest poprawnym formatem (YYYY/YYYY+1)
  - Obsługa błędów API (404, 500)

- **Typy**: 
  - Props: `{ season: string }`
  - DTO: `ListLeaguesResponseDto`, `LeagueWithSeasonsDto`
  - ViewModel: `LeagueViewModel` (opcjonalnie, jeśli potrzebna transformacja)

- **Props**: 
  ```typescript
  interface LeaguesGridProps {
    season: string;
  }
  ```

### CountrySection

- **Opis komponentu**: React component wyświetlający sekcję dla jednego kraju z listą lig w tym kraju. Zawiera flagę kraju i listę kart lig.

- **Główne elementy**: 
  - `CountryFlag` component (ikona flagi kraju)
  - Nagłówek z nazwą kraju (opcjonalnie)
  - `LeagueCard[]` - karty lig w kraju
  - Grid layout dla kart

- **Obsługiwane interakcje**: Brak (tylko prezentacja)

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ countryCode: string; leagues: LeagueWithSeasonsDto[] }`

- **Props**: 
  ```typescript
  interface CountrySectionProps {
    countryCode: string;
    leagues: LeagueWithSeasonsDto[];
  }
  ```

### LeagueCard

- **Opis komponentu**: React component wyświetlający pojedynczą kartę ligi z flagą kraju, nazwą ligi i opcjonalnie liczbą klubów. Klikalna karta przekierowująca do listy klubów.

- **Główne elementy**: 
  - `CountryFlag` component
  - Nazwa ligi (`league.name`)
  - Opcjonalnie: liczba klubów w sezonie
  - Link do `/leagues/[league_id]`
  - Hover effects (Tailwind)

- **Obsługiwane interakcje**: 
  - Kliknięcie → nawigacja do `/leagues/[league_id]`
  - Keyboard navigation (Enter/Space)

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ league: LeagueWithSeasonsDto; season: string }`

- **Props**: 
  ```typescript
  interface LeagueCardProps {
    league: LeagueWithSeasonsDto;
    season: string;
  }
  ```

### EmptyState

- **Opis komponentu**: Komponent wyświetlający komunikat gdy brak lig w aktualnym sezonie.

- **Główne elementy**: 
  - Ikona (Lucide icons)
  - Tytuł: "Brak lig w aktualnym sezonie"
  - Opis: "Nie znaleziono lig dla sezonu {season}"
  - Opcjonalnie: CTA do wyboru innego sezonu

- **Obsługiwane interakcje**: Brak

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ season: string }`

- **Props**: 
  ```typescript
  interface EmptyStateProps {
    season: string;
  }
  ```

## 5. Typy

### DTO (z `src/types.ts`)

- `ListLeaguesResponseDto`: 
  ```typescript
  {
    data: LeagueWithSeasonsDto[];
  }
  ```

- `LeagueWithSeasonsDto`: 
  ```typescript
  {
    id: string;
    name: string;
    country_code: string;
    seasons: string[];
  }
  ```

### ViewModel (opcjonalnie)

Jeśli potrzebna transformacja danych przed wyświetleniem:

- `LeagueViewModel`: 
  ```typescript
  {
    id: string;
    name: string;
    countryCode: string;
    seasons: string[];
    clubCount?: number; // jeśli pobieramy z API
  }
  ```

- `CountryGroupedLeagues`: 
  ```typescript
  {
    countryCode: string;
    leagues: LeagueViewModel[];
  }
  ```

## 6. Zarządzanie stanem

### React Query

- **Query key**: `['leagues', season]`
- **Query function**: `fetchLeagues(season)` → `ListLeaguesResponseDto`
- **Cache time**: 1h (dane statyczne)
- **Stale time**: 1h

### Custom Hook (opcjonalnie)

```typescript
function useLeagues(season: string) {
  return useQuery({
    queryKey: ['leagues', season],
    queryFn: () => fetchLeagues(season),
    staleTime: 3600000, // 1h
    cacheTime: 3600000,
  });
}
```

### Stan lokalny

- `selectedSeason`: string (z props lub z API `/seasons`)
- `groupedLeagues`: Map<string, LeagueWithSeasonsDto[]> (grupowanie według `country_code`)

## 7. Integracja API

### Endpoint

- **URL**: `GET /api/v1/leagues?season={season}`
- **Metoda**: GET
- **Auth**: Nie wymagana (publiczny endpoint)

### Request

- **Query params**: 
  - `season` (string, format: YYYY/YYYY+1)

### Response

- **200 OK**: `ListLeaguesResponseDto`
- **400 Bad Request**: Niepoprawny format sezonu
- **500 Internal Server Error**: Błąd serwera

### Funkcja API Client

```typescript
// src/lib/api/leagues.ts
export async function fetchLeagues(season: string): Promise<ListLeaguesResponseDto> {
  const response = await fetch(`/api/v1/leagues?season=${encodeURIComponent(season)}`);
  if (!response.ok) {
    throw new Error('Failed to fetch leagues');
  }
  return response.json();
}
```

### Pobranie aktualnego sezonu

```typescript
// src/lib/api/seasons.ts
export async function fetchCurrentSeason(): Promise<string> {
  const response = await fetch('/api/v1/seasons');
  const data: ListSeasonsResponseDto = await response.json();
  // Zwróć najnowszy sezon (pierwszy w liście, jeśli sortowane DESC)
  return data.data[0] || '2024/2025'; // fallback
}
```

## 8. Interakcje użytkownika

### Kliknięcie w kartę ligi

- **Akcja**: Kliknięcie w `LeagueCard`
- **Rezultat**: Przekierowanie do `/leagues/[league_id]` z parametrem sezonu
- **Implementacja**: 
  ```typescript
  <Link href={`/leagues/${league.id}?season=${season}`}>
    <LeagueCard league={league} season={season} />
  </Link>
  ```

### Keyboard navigation

- **Akcja**: Naciśnięcie Enter/Space na `LeagueCard` (gdy fokus)
- **Rezultat**: Taki sam jak kliknięcie
- **Implementacja**: Użyj `<Link>` z Shadcn/ui lub natywnego `<a>`

## 9. Warunki i walidacja

### Walidacja sezonu

- **Warunek**: `season` musi być w formacie `YYYY/YYYY+1` (np. "2024/2025")
- **Weryfikacja**: W `fetchLeagues` przed wywołaniem API
- **Obsługa błędu**: Wyświetlenie komunikatu błędu, fallback do domyślnego sezonu

### Sprawdzenie dostępności danych

- **Warunek**: Sprawdzenie czy `data.data.length > 0`
- **Obsługa**: Wyświetlenie `EmptyState` gdy brak lig

### Obsługa błędów API

- **400 Bad Request**: Niepoprawny format sezonu → komunikat błędu
- **500 Internal Server Error**: Błąd serwera → komunikat błędu z możliwością odświeżenia
- **Network error**: Błąd sieci → komunikat z sugestią spróbowania ponownie

## 10. Obsługa błędów

### Błędy API

- **Toast notification** (Shadcn/ui Toast) dla błędów API
- **Fallback UI**: Wyświetlenie `EmptyState` z komunikatem błędu
- **Retry mechanism**: Przycisk "Spróbuj ponownie" w `EmptyState`

### Błędy React

- **Error Boundary**: Globalny error boundary dla błędów React
- **Fallback**: Komunikat błędu z możliwością odświeżenia strony

### Edge cases

- **Brak sezonów w bazie**: Fallback do domyślnego sezonu "2024/2025"
- **Pusta lista lig**: Wyświetlenie `EmptyState`
- **Brak flagi kraju**: Fallback do ikony domyślnej lub tekstu

## 11. Kroki implementacji

1. **Utworzenie funkcji API client**:
   - Utwórz `src/lib/api/leagues.ts` z funkcją `fetchLeagues`
   - Utwórz `src/lib/api/seasons.ts` z funkcją `fetchCurrentSeason`

2. **Utworzenie komponentu `LeaguesGrid`**:
   - Utwórz `src/components/LeaguesGrid.tsx` (React component)
   - Zaimplementuj `useQuery` do pobrania lig
   - Zaimplementuj grupowanie według `country_code`
   - Dodaj loading state z Skeleton components
   - Dodaj error handling

3. **Utworzenie komponentu `CountrySection`**:
   - Utwórz `src/components/CountrySection.tsx`
   - Zaimplementuj wyświetlanie flagi kraju
   - Zaimplementuj renderowanie listy `LeagueCard`

4. **Utworzenie komponentu `LeagueCard`**:
   - Utwórz `src/components/LeagueCard.tsx`
   - Zaimplementuj link do `/leagues/[league_id]`
   - Dodaj styling z Tailwind (hover effects)
   - Dodaj dostępność (aria-labels, keyboard navigation)

5. **Utworzenie komponentu `EmptyState`**:
   - Utwórz `src/components/EmptyState.tsx` (reusable component)
   - Zaimplementuj wyświetlanie komunikatu dla braku lig

6. **Utworzenie strony Astro `index.astro`**:
   - Utwórz `src/pages/index.astro`
   - Pobierz aktualny sezon (SSR lub client-side)
   - Renderuj `MainLayout` z `LeaguesGrid`
   - Przekaż `season` jako prop

7. **Dodanie responsywności**:
   - Zaimplementuj grid layout dla desktop (grid-cols-3)
   - Zaimplementuj listę dla mobile (flex-col)
   - Przetestuj na różnych rozmiarach ekranów

8. **Dodanie dostępności**:
   - Dodaj aria-labels dla kart lig
   - Zaimplementuj keyboard navigation
   - Przetestuj z screen readerem

9. **Dodanie loading states**:
   - Zaimplementuj Skeleton components dla siatki lig
   - Dodaj minimum display time (200ms) aby uniknąć migotania

10. **Testowanie**:
    - Przetestuj pobieranie lig dla różnych sezonów
    - Przetestuj obsługę błędów API
    - Przetestuj responsywność
    - Przetestuj dostępność

