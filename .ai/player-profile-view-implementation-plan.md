# Plan implementacji widoku Profil zawodnika

## 1. Przegląd

Widok profilu zawodnika (`/players/[player_id]`) wyświetla szczegółowe informacje o zawodniku oraz chronologiczną historię jego klubów z oznaczeniami transferów. Umożliwia użytkownikowi przeglądanie kariery zawodnika przez różne sezony i kluby.

**Mapowanie do historyjek użytkownika**: US-005

## 2. Routing widoku

- **Ścieżka**: `/players/[player_id]`
- **Plik**: `src/pages/players/[player_id].astro`
- **Layout**: `MainLayout` (z `Header` i `Footer`)
- **Prerender**: `false` (dynamic routing)

## 3. Struktura komponentów

```
[player_id].astro (Astro page)
├── MainLayout
│   ├── Header
│   └── Footer
├── Breadcrumbs
├── PlayerProfile (React component)
└── PlayerHistoryTimeline (React component)
    └── HistoryEntry[] (React component)
```

## 4. Szczegóły komponentów

### [player_id].astro

- **Opis komponentu**: Strona Astro z dynamicznym routingiem, która pobiera `player_id` z URL i przekazuje go do komponentów React.

- **Główne elementy**: 
  - Import `MainLayout`, `Breadcrumbs`
  - Import `PlayerProfile`, `PlayerHistoryTimeline`
  - Pobranie `player_id` z `Astro.params`
  - Renderowanie komponentów

- **Obsługiwane interakcje**: Brak

- **Obsługiwana walidacja**: 
  - Sprawdzenie czy `player_id` jest poprawnym UUID

- **Typy**: 
  - Props dla komponentów: `{ playerId: string }`

### PlayerProfile

- **Opis komponentu**: React component wyświetlający podstawowe dane zawodnika w formie kart lub sekcji.

- **Główne elementy**: 
  - Imię i nazwisko (nagłówek)
  - Data urodzenia (format: DD.MM.YYYY) z wiekiem
  - Wzrost, waga
  - Zasięg w ataku, zasięg w bloku
  - Flaga kraju (`CountryFlag`)
  - Pozycja
  - Shadcn/ui `Card` components dla sekcji danych

- **Obsługiwane interakcje**: Brak (tylko prezentacja)

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ player: PlayerDto }`

- **Props**: 
  ```typescript
  interface PlayerProfileProps {
    player: PlayerDto;
  }
  ```

### PlayerHistoryTimeline

- **Opis komponentu**: React component wyświetlający chronologiczną historię klubów zawodnika jako timeline (desktop) lub listę pionową (mobile).

- **Główne elementy**: 
  - Timeline z liniami łączącymi (desktop)
  - Lista pionowa (mobile)
  - `HistoryEntry[]` - pozycje w historii
  - Sortowanie: najnowsze na górze (DESC)

- **Obsługiwane interakcje**: 
  - Kliknięcie w `HistoryEntry` → nawigacja do `/clubs/[club_id]?season={season}`

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ history: PlayerHistoryResponseDto }`

- **Props**: 
  ```typescript
  interface PlayerHistoryTimelineProps {
    history: PlayerHistoryResponseDto;
  }
  ```

### HistoryEntry

- **Opis komponentu**: Komponent wyświetlający pojedynczą pozycję w historii klubów zawodnika z oznaczeniami transferów.

- **Główne elementy**: 
  - Sezon (format: YYYY/YYYY+1)
  - Nazwa klubu (link)
  - Numer koszulki
  - Nazwy lig (lista)
  - Oznaczenie transferu (ikona/badge jeśli `is_player_changed_the_club: true`)
  - `club_in_season` (opcjonalnie, dla debugowania)

- **Obsługiwane interakcje**: 
  - Kliknięcie w nazwę klubu → nawigacja do `/clubs/[club_id]?season={season}`

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ entry: PlayerHistoryEntryDto }`

- **Props**: 
  ```typescript
  interface HistoryEntryProps {
    entry: PlayerHistoryEntryDto;
  }
  ```

## 5. Typy

### DTO (z `src/types.ts`)

- `GetPlayerResponseDto` (identyczne z `PlayerDto`): 
  ```typescript
  {
    id: string;
    name: string;
    surname: string;
    birthday: string | null;
    height: number | null;
    weight: number | null;
    attack_reach: number | null;
    block_reach: number | null;
    country_code: string;
    position: PlayerPositionEnum;
  }
  ```

- `PlayerHistoryResponseDto`: 
  ```typescript
  {
    player_id: string;
    entries: PlayerHistoryEntryDto[];
  }
  ```

- `PlayerHistoryEntryDto`: 
  ```typescript
  {
    club_id: string;
    club_name: string;
    season: string;
    jersey_number: number | null;
    is_player_changed_the_club: boolean;
    club_in_season: number;
    league_ids: string[];
    league_names: string[];
  }
  ```

## 6. Zarządzanie stanem

### React Query

- **Query key dla zawodnika**: `['player', playerId]`
- **Query function**: `fetchPlayer(playerId)` → `GetPlayerResponseDto`
- **Query key dla historii**: `['player-history', playerId]`
- **Query function**: `fetchPlayerHistory(playerId)` → `PlayerHistoryResponseDto`
- **Cache time**: 5min
- **Stale time**: 5min

### Custom Hooks

```typescript
function usePlayer(playerId: string) {
  return useQuery({
    queryKey: ['player', playerId],
    queryFn: () => fetchPlayer(playerId),
    staleTime: 300000,
  });
}

function usePlayerHistory(playerId: string) {
  return useQuery({
    queryKey: ['player-history', playerId],
    queryFn: () => fetchPlayerHistory(playerId),
    staleTime: 300000,
    enabled: !!playerId,
  });
}
```

## 7. Integracja API

### Endpoint 1: Pobranie zawodnika

- **URL**: `GET /api/v1/players/{player_id}`
- **Metoda**: GET
- **Auth**: Nie wymagana

### Endpoint 2: Pobranie historii zawodnika

- **URL**: `GET /api/v1/players/{player_id}/history?order=desc`
- **Metoda**: GET
- **Auth**: Nie wymagana

### Funkcje API Client

```typescript
// src/lib/api/players.ts
export async function fetchPlayer(playerId: string): Promise<GetPlayerResponseDto> {
  const response = await fetch(`/api/v1/players/${playerId}`);
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Player not found');
    }
    throw new Error('Failed to fetch player');
  }
  return response.json();
}

export async function fetchPlayerHistory(playerId: string): Promise<PlayerHistoryResponseDto> {
  const response = await fetch(`/api/v1/players/${playerId}/history?order=desc`);
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Player history not found');
    }
    throw new Error('Failed to fetch player history');
  }
  return response.json();
}
```

## 8. Interakcje użytkownika

### Kliknięcie w klub w historii

- **Akcja**: Kliknięcie w nazwę klubu w `HistoryEntry`
- **Rezultat**: Nawigacja do `/clubs/[club_id]?season={season}`

### Breadcrumbs navigation

- **Akcja**: Kliknięcie w breadcrumbs
- **Rezultat**: Nawigacja do poprzedniego poziomu (klub lub liga)

## 9. Warunki i walidacja

### Walidacja parametrów URL

- **Warunek**: `player_id` musi być poprawnym UUID
- **Weryfikacja**: W `[player_id].astro` przed renderowaniem
- **Obsługa błędu**: Przekierowanie na 404

### Sprawdzenie dostępności danych

- **Warunek**: Sprawdzenie czy zawodnik istnieje
- **Obsługa**: Wyświetlenie 404 gdy zawodnik nie istnieje

### Obsługa błędów API

- **404 Not Found**: Zawodnik nie istnieje → przekierowanie na 404
- **500 Internal Server Error**: Błąd serwera → komunikat błędu

## 10. Obsługa błędów

### Błędy API

- **Toast notification** dla błędów API
- **404**: Przekierowanie na stronę 404
- **500**: Komunikat błędu z możliwością odświeżenia

### Edge cases

- **Brak historii klubów**: Wyświetlenie komunikatu "Brak historii klubów"
- **Brak danych zawodnika** (wzrost, waga, etc.): Wyświetlenie "—"
- **Brak daty urodzenia**: Ukrycie wieku
- **Brak numeru koszulki**: Wyświetlenie "—"

## 11. Kroki implementacji

1. **Utworzenie funkcji API client**:
   - Dodaj `fetchPlayer` do `src/lib/api/players.ts`
   - Dodaj `fetchPlayerHistory` do `src/lib/api/players.ts`

2. **Utworzenie custom hooks**:
   - Utwórz `src/lib/hooks/usePlayer.ts`
   - Utwórz `src/lib/hooks/usePlayerHistory.ts`

3. **Utworzenie komponentu `PlayerProfile`**:
   - Utwórz `src/components/PlayerProfile.tsx`
   - Zaimplementuj formatowanie dat (DD.MM.YYYY) i obliczanie wieku
   - Dodaj Shadcn/ui `Card` components

4. **Utworzenie komponentu `PlayerHistoryTimeline`**:
   - Utwórz `src/components/PlayerHistoryTimeline.tsx`
   - Zaimplementuj timeline z liniami (desktop)
   - Zaimplementuj listę pionową (mobile)
   - Dodaj responsywność

5. **Utworzenie komponentu `HistoryEntry`**:
   - Utwórz `src/components/HistoryEntry.tsx`
   - Zaimplementuj oznaczenia transferów (ikona/badge)
   - Dodaj linki do klubów

6. **Utworzenie strony Astro `[player_id].astro`**:
   - Utwórz `src/pages/players/[player_id].astro`
   - Pobierz `player_id` z `Astro.params`
   - Waliduj UUID
   - Renderuj `MainLayout` z komponentami

7. **Dodanie dostępności**:
   - Dodaj aria-labels
   - Zaimplementuj keyboard navigation
   - Przetestuj z screen readerem

8. **Testowanie**:
   - Przetestuj pobieranie danych zawodnika
   - Przetestuj wyświetlanie historii
   - Przetestuj obsługę błędów (404, 500)
   - Przetestuj responsywność

