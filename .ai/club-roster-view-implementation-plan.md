# Plan implementacji widoku Skład klubu

## 1. Przegląd

Widok składu klubu (`/clubs/[club_id]`) wyświetla pełny skład klubu (zawodnicy + staff) dla wybranego sezonu w formie tabeli z możliwością sortowania i przełączania między sezonami. Zawiera również funkcję polubienia klubu dla zalogowanych użytkowników oraz wskaźniki transferów zawodników.

**Mapowanie do historyjek użytkownika**: US-003, US-004, US-008

## 2. Routing widoku

- **Ścieżka**: `/clubs/[club_id]`
- **Plik**: `src/pages/clubs/[club_id].astro`
- **Layout**: `MainLayout` (z `Header` i `Footer`)
- **Prerender**: `false` (dynamic routing z parametrem)

## 3. Struktura komponentów

```
[club_id].astro (Astro page)
├── MainLayout
│   ├── Header
│   └── Footer
├── Breadcrumbs
├── ClubHeader (React component)
│   ├── FavoriteButton (React component)
│   └── SeasonSelector (React component)
├── RosterTable (React component)
│   └── RosterTableRow[] (React component)
├── RosterTableMobile (React component)
│   └── RosterCard[] (React component)
├── StaffSection (React component)
│   └── StaffCard[] (React component)
└── EmptyState (React component)
```

## 4. Szczegóły komponentów

### [club_id].astro

- **Opis komponentu**: Strona Astro z dynamicznym routingiem, która pobiera `club_id` z URL i przekazuje go do komponentów React. Pobiera również sezon z query params.

- **Główne elementy**: 
  - Import `MainLayout`
  - Import `Breadcrumbs`
  - Import `ClubHeader`, `RosterTable`, `RosterTableMobile`, `StaffSection`
  - Pobranie `club_id` z `Astro.params`
  - Pobranie `season` z query params lub aktualny sezon
  - Renderowanie komponentów

- **Obsługiwane interakcje**: Brak (statyczna strona Astro)

- **Obsługiwana walidacja**: 
  - Sprawdzenie czy `club_id` jest poprawnym UUID
  - Sprawdzenie czy `season` jest poprawnym formatem (jeśli podany)

- **Typy**: 
  - Props dla komponentów: `{ clubId: string; season: string }`

- **Props**: 
  ```typescript
  interface PageProps {
    club_id: string;
  }
  ```

### ClubHeader

- **Opis komponentu**: React component wyświetlający nagłówek widoku z nazwą klubu, ligą, sezonem, przyciskiem polubienia i selektorem sezonu.

- **Główne elementy**: 
  - Nazwa klubu
  - Nazwa ligi (z danych składu)
  - Sezon
  - `FavoriteButton` (tylko dla zalogowanych)
  - `SeasonSelector` (dropdown sezonów)

- **Obsługiwane interakcje**: Brak (tylko prezentacja)

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ clubId: string; currentSeason: string; seasons: string[]; league: { id: string; name: string; country_code: string } | null }`

- **Props**: 
  ```typescript
  interface ClubHeaderProps {
    clubId: string;
    currentSeason: string;
    seasons: string[];
    league: {
      id: string;
      name: string;
      country_code: string;
    } | null;
  }
  ```

### SeasonSelector

- **Opis komponentu**: React component wyświetlający dropdown do wyboru sezonu. Dynamicznie ładuje sezony dla klubu i umożliwia przełączanie między sezonami.

- **Główne elementy**: 
  - Shadcn/ui `Select` component
  - Lista sezonów (sortowane DESC, najnowsze pierwsze)
  - Aktualny wybrany sezon
  - Loading state podczas ładowania sezonów

- **Obsługiwane interakcje**: 
  - Zmiana sezonu → aktualizacja URL query param i odświeżenie danych składu
  - Używa `useRouter` lub `window.location` do aktualizacji URL

- **Obsługiwana walidacja**: 
  - Sprawdzenie czy wybrany sezon istnieje w liście sezonów

- **Typy**: 
  - Props: `{ clubId: string; currentSeason: string; seasons: string[]; onSeasonChange: (season: string) => void }`

- **Props**: 
  ```typescript
  interface SeasonSelectorProps {
    clubId: string;
    currentSeason: string;
    seasons: string[];
    onSeasonChange: (season: string) => void;
  }
  ```

### FavoriteButton

- **Opis komponentu**: React component wyświetlający przycisk polubienia klubu (ikona serca). Tylko dla zalogowanych użytkowników. Używa optymistycznych aktualizacji.

- **Główne elementy**: 
  - Ikona serca (Lucide icons: Heart, HeartFilled)
  - Przycisk (Shadcn/ui Button)
  - Tooltip z komunikatem
  - Loading state podczas mutacji

- **Obsługiwane interakcje**: 
  - Kliknięcie → dodanie/usunięcie klubu z ulubionych
  - Optymistyczna aktualizacja UI przed odpowiedzią API
  - Toast notification po sukcesie

- **Obsługiwana walidacja**: 
  - Sprawdzenie czy użytkownik jest zalogowany
  - Obsługa błędów API (409 - już w ulubionych, 404 - klub nie istnieje)

- **Typy**: 
  - Props: `{ clubId: string; isFavorite: boolean }`

- **Props**: 
  ```typescript
  interface FavoriteButtonProps {
    clubId: string;
    isFavorite: boolean;
  }
  ```

### RosterTable

- **Opis komponentu**: React component wyświetlający tabelę składu zawodników na desktop. Używa Shadcn/ui Table component. Obsługuje sortowanie po kolumnach.

- **Główne elementy**: 
  - Shadcn/ui `Table` component
  - Nagłówki kolumn: numer, imię i nazwisko, data urodzenia, wzrost, waga, zasięg ataku, zasięg bloku, kraj, pozycja
  - `RosterTableRow[]` - wiersze tabeli
  - Przyciski sortowania w nagłówkach (kliknięcie zmienia sortowanie)
  - Wyszarzenie zawodników z `is_player_changed_the_club: true`

- **Obsługiwane interakcje**: 
  - Kliknięcie w nagłówek kolumny → sortowanie według tej kolumny
  - Kliknięcie w wiersz zawodnika → nawigacja do `/players/[player_id]`
  - Zmiana kierunku sortowania (asc/desc) przy ponownym kliknięciu

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ players: ClubRosterPlayerDto[]; sortBy: string; sortOrder: 'asc' | 'desc'; onSortChange: (column: string) => void; onPlayerClick: (playerId: string) => void }`

- **Props**: 
  ```typescript
  interface RosterTableProps {
    players: ClubRosterPlayerDto[];
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    onSortChange: (column: string) => void;
    onPlayerClick: (playerId: string) => void;
  }
  ```

### RosterTableMobile

- **Opis komponentu**: React component wyświetlający skład zawodników jako karty na mobile zamiast tabeli. Każdy zawodnik jako osobna karta.

- **Główne elementy**: 
  - `RosterCard[]` - karty zawodników
  - Shadcn/ui `Card` component
  - Wszystkie dane zawodnika w formie kart
  - Wyszarzenie zawodników z `is_player_changed_the_club: true`

- **Obsługiwane interakcje**: 
  - Kliknięcie w kartę zawodnika → nawigacja do `/players/[player_id]`

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ players: ClubRosterPlayerDto[]; onPlayerClick: (playerId: string) => void }`

- **Props**: 
  ```typescript
  interface RosterTableMobileProps {
    players: ClubRosterPlayerDto[];
    onPlayerClick: (playerId: string) => void;
  }
  ```

### RosterTableRow / RosterCard

- **Opis komponentu**: Komponent wyświetlający pojedynczego zawodnika w tabeli (desktop) lub jako kartę (mobile). Zawiera wszystkie dane zawodnika i obsługuje wskaźniki transferów.

- **Główne elementy**: 
  - Numer koszulki
  - Imię i nazwisko (link do profilu)
  - Data urodzenia (format: DD.MM.YYYY)
  - Wzrost, waga
  - Zasięg w ataku, zasięg w bloku
  - Flaga kraju (`CountryFlag`)
  - Pozycja
  - Wyszarzenie jeśli `is_player_changed_the_club: true`

- **Obsługiwane interakcje**: 
  - Kliknięcie w imię i nazwisko → nawigacja do `/players/[player_id]`

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ player: ClubRosterPlayerDto }`

- **Props**: 
  ```typescript
  interface RosterTableRowProps {
    player: ClubRosterPlayerDto;
  }
  ```

### StaffSection

- **Opis komponentu**: React component wyświetlający sekcję staff/trenerów klubu. Wyświetla trenerów jako karty z rolą.

- **Główne elementy**: 
  - Nagłówek sekcji "Staff / Trenerzy"
  - `StaffCard[]` - karty trenerów
  - Shadcn/ui `Card` component
  - Grid layout dla kart

- **Obsługiwane interakcje**: Brak (tylko prezentacja)

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ staff: ClubRosterCoachDto[] }`

- **Props**: 
  ```typescript
  interface StaffSectionProps {
    staff: ClubRosterCoachDto[];
  }
  ```

### StaffCard

- **Opis komponentu**: Komponent wyświetlający pojedynczego trenera jako kartę z danymi i rolą.

- **Główne elementy**: 
  - Imię i nazwisko trenera
  - Rola (np. "Główny trener")
  - Flaga kraju
  - Data urodzenia (opcjonalnie)

- **Obsługiwane interakcje**: Brak

- **Obsługiwana walidacja**: Brak

- **Typy**: 
  - Props: `{ coach: ClubRosterCoachDto }`

- **Props**: 
  ```typescript
  interface StaffCardProps {
    coach: ClubRosterCoachDto;
  }
  ```

### EmptyState

- **Opis komponentu**: Komponent wyświetlający komunikat gdy klub nie ma składu dla danego sezonu.

- **Główne elementy**: 
  - Ikona
  - Tytuł: "Brak składu dla sezonu"
  - Opis: "Klub nie ma składu dla sezonu {season}"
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

- `ClubRosterResponseDto`: 
  ```typescript
  {
    club_id: string;
    season: string;
    league: {
      id: string;
      name: string;
      country_code: string;
    } | null;
    players: ClubRosterPlayerDto[];
    staff: ClubRosterCoachDto[];
  }
  ```

- `ClubRosterPlayerDto`: 
  ```typescript
  {
    player_id: string;
    jersey_number: number | null;
    is_player_changed_the_club: boolean;
    club_in_season: number;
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

- `ClubRosterCoachDto`: 
  ```typescript
  {
    coach_id: string;
    name: string;
    surname: string;
    country_code: string;
    birthday: string | null;
    role: {
      code: number;
      name_pl: string;
    };
    club_in_season: number;
  }
  ```

- `ClubSeasonsResponseDto`: 
  ```typescript
  {
    club_id: string;
    seasons: string[];
  }
  ```

### ViewModel (opcjonalnie)

- `SortedRosterPlayer`: 
  ```typescript
  ClubRosterPlayerDto & {
    sortKey: string | number; // dla sortowania
  }
  ```

## 6. Zarządzanie stanem

### React Query

- **Query key dla sezonów**: `['club-seasons', clubId]`
- **Query function**: `fetchClubSeasons(clubId)` → `ClubSeasonsResponseDto`
- **Query key dla składu**: `['club-roster', clubId, season]`
- **Query function**: `fetchClubRoster(clubId, season)` → `ClubRosterResponseDto`
- **Query key dla ulubionych**: `['favorite-clubs']` (shared)
- **Cache time**: 5min
- **Stale time**: 5min

### Custom Hooks

```typescript
function useClubSeasons(clubId: string) {
  return useQuery({
    queryKey: ['club-seasons', clubId],
    queryFn: () => fetchClubSeasons(clubId),
    staleTime: 300000,
  });
}

function useClubRoster(clubId: string, season: string) {
  return useQuery({
    queryKey: ['club-roster', clubId, season],
    queryFn: () => fetchClubRoster(clubId, season),
    staleTime: 300000,
    enabled: !!clubId && !!season,
  });
}

function useFavoriteClubs() {
  return useQuery({
    queryKey: ['favorite-clubs'],
    queryFn: fetchFavoriteClubs,
    enabled: !!user, // tylko dla zalogowanych
  });
}

function useAddFavoriteClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (clubId: string) => addFavoriteClub(clubId),
    onMutate: async (clubId) => {
      // Optymistyczna aktualizacja
      await queryClient.cancelQueries(['favorite-clubs']);
      const previous = queryClient.getQueryData(['favorite-clubs']);
      queryClient.setQueryData(['favorite-clubs'], (old: any) => ({
        ...old,
        clubs: [...(old?.clubs || []), { club_id: clubId }],
      }));
      return { previous };
    },
    onError: (err, clubId, context) => {
      // Rollback
      queryClient.setQueryData(['favorite-clubs'], context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries(['favorite-clubs']);
    },
  });
}

function useRemoveFavoriteClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (clubId: string) => removeFavoriteClub(clubId),
    onMutate: async (clubId) => {
      // Optymistyczna aktualizacja
      await queryClient.cancelQueries(['favorite-clubs']);
      const previous = queryClient.getQueryData(['favorite-clubs']);
      queryClient.setQueryData(['favorite-clubs'], (old: any) => ({
        ...old,
        clubs: (old?.clubs || []).filter((c: any) => c.club_id !== clubId),
      }));
      return { previous };
    },
    onError: (err, clubId, context) => {
      queryClient.setQueryData(['favorite-clubs'], context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries(['favorite-clubs']);
    },
  });
}
```

### Stan lokalny

- `selectedSeason`: string (z URL query params lub aktualny sezon)
- `sortBy`: string (domyślnie: 'jersey_number')
- `sortOrder`: 'asc' | 'desc' (domyślnie: 'asc')
- `isFavorite`: boolean (z `useFavoriteClubs`)

## 7. Integracja API

### Endpoint 1: Pobranie sezonów klubu

- **URL**: `GET /api/v1/clubs/{club_id}/seasons`
- **Metoda**: GET
- **Auth**: Nie wymagana

### Endpoint 2: Pobranie składu klubu

- **URL**: `GET /api/v1/clubs/{club_id}/roster?season={season}&include_staff=true&sort=jersey_number_asc`
- **Metoda**: GET
- **Auth**: Nie wymagana

### Endpoint 3: Pobranie ulubionych klubów

- **URL**: `GET /api/v1/me/favorite-clubs`
- **Metoda**: GET
- **Auth**: Wymagana

### Endpoint 4: Dodanie klubu do ulubionych

- **URL**: `POST /api/v1/me/favorite-clubs`
- **Metoda**: POST
- **Auth**: Wymagana
- **Body**: `{ club_id: string }`

### Endpoint 5: Usunięcie klubu z ulubionych

- **URL**: `DELETE /api/v1/me/favorite-clubs/{club_id}`
- **Metoda**: DELETE
- **Auth**: Wymagana

### Funkcje API Client

```typescript
// src/lib/api/clubs.ts
export async function fetchClubSeasons(clubId: string): Promise<ClubSeasonsResponseDto> {
  const response = await fetch(`/api/v1/clubs/${clubId}/seasons`);
  if (!response.ok) {
    throw new Error('Failed to fetch club seasons');
  }
  return response.json();
}

export async function fetchClubRoster(
  clubId: string,
  season: string,
  includeStaff: boolean = true,
  sort: string = 'jersey_number_asc'
): Promise<ClubRosterResponseDto> {
  const response = await fetch(
    `/api/v1/clubs/${clubId}/roster?season=${encodeURIComponent(season)}&include_staff=${includeStaff}&sort=${sort}`
  );
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Roster not found');
    }
    throw new Error('Failed to fetch club roster');
  }
  return response.json();
}

// src/lib/api/favorites.ts
export async function fetchFavoriteClubs(): Promise<ListMyFavoriteClubsResponseDto> {
  const response = await fetch('/api/v1/me/favorite-clubs');
  if (!response.ok) {
    throw new Error('Failed to fetch favorite clubs');
  }
  return response.json();
}

export async function addFavoriteClub(clubId: string): Promise<FavoriteClubDto> {
  const response = await fetch('/api/v1/me/favorite-clubs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ club_id: clubId }),
  });
  if (!response.ok) {
    throw new Error('Failed to add favorite club');
  }
  return response.json();
}

export async function removeFavoriteClub(clubId: string): Promise<void> {
  const response = await fetch(`/api/v1/me/favorite-clubs/${clubId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to remove favorite club');
  }
}
```

## 8. Interakcje użytkownika

### Zmiana sezonu

- **Akcja**: Wybór sezonu w `SeasonSelector`
- **Rezultat**: 
  - Aktualizacja URL query param `?season={selectedSeason}`
  - Odświeżenie danych składu (React Query automatycznie)
  - Scroll do góry tabeli (opcjonalnie)

### Sortowanie tabeli

- **Akcja**: Kliknięcie w nagłówek kolumny
- **Rezultat**: 
  - Zmiana `sortBy` i `sortOrder`
  - Resortowanie danych lokalnie (lub nowe zapytanie API z parametrem `sort`)
  - Wizualne oznaczenie aktywnej kolumny i kierunku sortowania

### Polubienie klubu

- **Akcja**: Kliknięcie w `FavoriteButton`
- **Rezultat**: 
  - Optymistyczna aktualizacja UI (zmiana ikony serca)
  - Wywołanie API
  - Toast notification po sukcesie
  - Rollback w przypadku błędu

### Kliknięcie w zawodnika

- **Akcja**: Kliknięcie w wiersz/kartę zawodnika
- **Rezultat**: Nawigacja do `/players/[player_id]`

## 9. Warunki i walidacja

### Walidacja parametrów URL

- **Warunek**: `club_id` musi być poprawnym UUID
- **Weryfikacja**: W `[club_id].astro` przed renderowaniem
- **Obsługa błędu**: Przekierowanie na 404

### Walidacja sezonu

- **Warunek**: `season` musi być w formacie `YYYY/YYYY+1` i istnieć w liście sezonów klubu
- **Weryfikacja**: W `SeasonSelector` i przed wywołaniem API
- **Obsługa błędu**: Fallback do aktualnego sezonu

### Sprawdzenie dostępności danych

- **Warunek**: Sprawdzenie czy `players.length > 0` lub `staff.length > 0`
- **Obsługa**: Wyświetlenie `EmptyState` gdy brak składu

### Autoryzacja dla ulubionych

- **Warunek**: Użytkownik musi być zalogowany
- **Weryfikacja**: W `FavoriteButton` przed wyświetleniem
- **Obsługa**: Ukrycie przycisku dla niezalogowanych

### Obsługa błędów API

- **400 Bad Request**: Niepoprawny format sezonu → komunikat błędu
- **404 Not Found**: Klub nie istnieje lub brak składu → `EmptyState` lub przekierowanie na 404
- **401 Unauthorized**: Brak autentykacji dla ulubionych → ukrycie przycisku
- **409 Conflict**: Klub już w ulubionych → komunikat
- **500 Internal Server Error**: Błąd serwera → komunikat błędu

## 10. Obsługa błędów

### Błędy API

- **Toast notification** dla błędów API
- **Fallback UI**: Wyświetlenie `EmptyState` z komunikatem błędu dla braku składu
- **Retry mechanism**: Przycisk "Spróbuj ponownie" w `EmptyState`

### Błędy React

- **Error Boundary**: Globalny error boundary
- **Fallback**: Komunikat błędu z możliwością odświeżenia strony

### Edge cases

- **Brak składu dla sezonu**: Wyświetlenie `EmptyState` (404 z API traktowany jako empty state)
- **Brak zawodników, ale jest staff**: Wyświetlenie tylko sekcji staff
- **Brak numeru koszulki**: Wyświetlenie "—" lub pustego pola
- **Brak danych zawodnika** (wzrost, waga, etc.): Wyświetlenie "—"
- **Brak logo klubu**: Fallback do ikony domyślnej
- **Brak flagi kraju**: Fallback do ikony domyślnej

## 11. Kroki implementacji

1. **Utworzenie funkcji API client**:
   - Dodaj `fetchClubSeasons` do `src/lib/api/clubs.ts`
   - Dodaj `fetchClubRoster` do `src/lib/api/clubs.ts`
   - Utwórz `src/lib/api/favorites.ts` z funkcjami dla ulubionych

2. **Utworzenie custom hooks**:
   - Utwórz `src/lib/hooks/useClubSeasons.ts`
   - Utwórz `src/lib/hooks/useClubRoster.ts`
   - Utwórz `src/lib/hooks/useFavoriteClubs.ts`
   - Utwórz `src/lib/hooks/useAddFavoriteClub.ts`
   - Utwórz `src/lib/hooks/useRemoveFavoriteClub.ts`

3. **Utworzenie komponentu `SeasonSelector`**:
   - Utwórz `src/components/SeasonSelector.tsx`
   - Zaimplementuj Shadcn/ui `Select`
   - Dodaj obsługę zmiany sezonu z aktualizacją URL

4. **Utworzenie komponentu `FavoriteButton`**:
   - Utwórz `src/components/FavoriteButton.tsx`
   - Zaimplementuj optymistyczne aktualizacje
   - Dodaj toast notifications

5. **Utworzenie komponentu `ClubHeader`**:
   - Utwórz `src/components/ClubHeader.tsx`
   - Zintegruj `SeasonSelector` i `FavoriteButton`

6. **Utworzenie komponentu `RosterTable`**:
   - Utwórz `src/components/RosterTable.tsx`
   - Zaimplementuj Shadcn/ui `Table`
   - Dodaj sortowanie po kolumnach
   - Dodaj wyszarzenie dla transferów

7. **Utworzenie komponentu `RosterTableMobile`**:
   - Utwórz `src/components/RosterTableMobile.tsx`
   - Zaimplementuj karty zawodników
   - Dodaj wyszarzenie dla transferów

8. **Utworzenie komponentu `RosterTableRow` / `RosterCard`**:
   - Utwórz `src/components/RosterTableRow.tsx`
   - Utwórz `src/components/RosterCard.tsx`
   - Zaimplementuj formatowanie dat (DD.MM.YYYY)
   - Dodaj linki do profilu zawodnika

9. **Utworzenie komponentu `StaffSection`**:
   - Utwórz `src/components/StaffSection.tsx`
   - Utwórz `src/components/StaffCard.tsx`

10. **Utworzenie strony Astro `[club_id].astro`**:
    - Utwórz `src/pages/clubs/[club_id].astro`
    - Pobierz `club_id` z `Astro.params`
    - Pobierz `season` z query params lub aktualny sezon
    - Waliduj UUID `club_id`
    - Renderuj `MainLayout` z komponentami

11. **Dodanie responsywności**:
    - Zaimplementuj warunkowe renderowanie `RosterTable` (desktop) i `RosterTableMobile` (mobile)
    - Użyj media queries lub hook `useMediaQuery`
    - Przetestuj na różnych rozmiarach ekranów

12. **Dodanie dostępności**:
    - Dodaj aria-labels dla przycisków sortowania
    - Dodaj aria-labels dla przycisku polubienia
    - Zaimplementuj keyboard navigation
    - Przetestuj z screen readerem

13. **Dodanie loading states**:
    - Zaimplementuj Skeleton components dla tabeli i dropdown
    - Dodaj minimum display time (200ms)

14. **Testowanie**:
    - Przetestuj pobieranie składu dla różnych klubów i sezonów
    - Przetestuj sortowanie tabeli
    - Przetestuj przełączanie sezonów
    - Przetestuj polubienie klubu (zalogowany/niezalogowany)
    - Przetestuj obsługę błędów API
    - Przetestuj responsywność
    - Przetestuj dostępność

