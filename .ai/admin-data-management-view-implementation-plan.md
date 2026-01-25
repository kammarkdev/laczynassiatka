# Plan implementacji widoku Panel admina - Zarządzanie danymi

## 1. Przegląd

Widok zarządzania danymi (`/admin/data`) umożliwia administratorowi pełne zarządzanie wszystkimi encjami w systemie poprzez prosty interfejs CRUD. Widok zawiera zakładki dla różnych typów encji z listami rekordów i formularzami dodawania/edycji. Wymaga uprawnień administratora.

**Mapowanie do historyjek użytkownika**: US-015

## 2. Routing widoku

- **Ścieżka**: `/admin/data`
- **Plik**: `src/pages/admin/data.astro`
- **Layout**: `AdminLayout` (z sidebar)
- **Prerender**: `false`
- **Auth**: Wymagana + rola admin

## 3. Struktura komponentów

```
admin/data.astro
├── AdminLayout
│   └── AdminSidebar
└── AdminDataManagement (React component)
    ├── EntityTabs (Players/Coaches/Clubs/Leagues/SeasonsManagement)
    ├── EntityList (React component)
    │   ├── EntityListItem[]
    │   ├── AddButton
    │   ├── EditButton[]
    │   └── DeleteButton[]
    ├── EntityForm (React component)
    │   ├── PlayerForm
    │   ├── CoachForm
    │   ├── ClubForm
    │   ├── LeagueForm
    │   └── SeasonsLeaguesForm
    ├── ConfirmDialog
    └── Pagination
```

## 4. Szczegóły komponentów

### AdminDataManagement

- **Opis**: Główny kontener zarządzania danymi z zakładkami dla różnych encji.

- **Główne elementy**: 
  - `EntityTabs` (zakładki)
  - `EntityList` (lista rekordów wybranej encji)
  - `EntityForm` (formularz dodawania/edycji)
  - `ConfirmDialog` (potwierdzenie usunięcia)

- **Obsługiwane interakcje**: 
  - Przełączanie zakładek
  - Otwieranie formularza dodawania
  - Otwieranie formularza edycji
  - Usuwanie rekordów

- **Typy**: 
  - Stan lokalny: `activeTab`, `isFormOpen`, `editingEntity`

### EntityTabs

- **Opis**: Zakładki dla różnych typów encji.

- **Główne elementy**: 
  - Tab: Players
  - Tab: Coaches
  - Tab: Clubs
  - Tab: Leagues
  - Tab: Seasons Management (powiązania klub-liga-sezon)

- **Obsługiwane interakcje**: 
  - Kliknięcie w zakładkę → zmiana widoku listy

### EntityList

- **Opis**: Lista rekordów dla wybranej encji w formie tabeli z akcjami.

- **Główne elementy**: 
  - Shadcn/ui `Table` component
  - Kolumny zależne od encji
  - Przycisk "Dodaj" (powyżej tabeli)
  - Przyciski "Edytuj" i "Usuń" dla każdego rekordu
  - `Pagination`
  - `EmptyState` gdy brak danych

- **Obsługiwane interakcje**: 
  - Kliknięcie "Dodaj" → otwarcie formularza dodawania
  - Kliknięcie "Edytuj" → otwarcie formularza edycji z danymi
  - Kliknięcie "Usuń" → dialog potwierdzenia → usunięcie

- **Typy**: 
  - Props: `{ entityType: 'players' | 'coaches' | 'clubs' | 'leagues' | 'seasons-leagues'; data: any[]; onAdd: () => void; onEdit: (entity: any) => void; onDelete: (id: string) => void }`

### PlayerForm

- **Opis**: Formularz dodawania/edycji zawodnika z obsługą powiązań sezon-klub.

- **Główne elementy**: 
  - Pola podstawowe: name, surname, birthday, height, weight, attack_reach, block_reach, country_code, position
  - Sekcja "Powiązania sezon-klub":
    - Lista istniejących powiązań (jeśli edycja)
    - Dla każdego powiązania: season (text), club dropdown, jersey_number, is_player_changed_the_club (checkbox), club_in_season
    - Przycisk "Dodaj powiązanie"
  - Dropdown dla `country_code` (lista krajów)
  - Dropdown dla `position` (enum values)
  - Dropdown dla `club_id` w każdym powiązaniu (lista klubów)
  - Przyciski: "Zapisz", "Anuluj"

- **Obsługiwane interakcje**: 
  - Submit → wywołanie POST lub PATCH
  - Dodawanie nowego powiązania sezon-klub
  - Zmiana klubu w dropdown dla powiązania
  - Usuwanie powiązania

- **Obsługiwana walidacja**: 
  - Real-time validation przez Zod
  - Walidacja wszystkich pól zgodnie z DB constraints
  - Walidacja formatu sezonu (`YYYY/YYYY+1`)
  - Sprawdzenie czy klub istnieje

- **Typy**: 
  - DTO: `CreatePlayerCommand`, `UpdatePlayerCommand`

### CoachForm

- **Opis**: Formularz dodawania/edycji trenera z obsługą powiązań sezon-klub-rola.

- **Główne elementy**: 
  - Pola podstawowe: name, surname, birthday, country_code, player_id (optional)
  - Sekcja "Powiązania sezon-klub-rola":
    - Lista istniejących powiązań (jeśli edycja)
    - Dla każdego powiązania: season, club dropdown, role dropdown (coach_roles), club_in_season
    - Przycisk "Dodaj powiązanie"
  - Dropdown dla `country_code`
  - Dropdown dla `player_id` (optional, autocomplete zawodników)
  - Dropdown dla `club_id` w powiązaniach
  - Dropdown dla `role` (coach_roles z API)
  - Przyciski: "Zapisz", "Anuluj"

- **Obsługiwane interakcje**: 
  - Analogiczne do PlayerForm
  - Dodawanie/edycja/usuwanie powiązań

- **Obsługiwana walidacja**: 
  - Real-time validation przez Zod
  - Walidacja zgodnie z DB constraints

- **Typy**: 
  - DTO: `CreateCoachCommand`, `UpdateCoachCommand`

### ClubForm

- **Opis**: Prosty formularz dodawania/edycji klubu (tylko podstawowe dane, bez powiązań).

- **Główne elementy**: 
  - Pola: name, country_code (dropdown), city, logo_url, founded_year
  - Przyciski: "Zapisz", "Anuluj"

- **Obsługiwane interakcje**: 
  - Submit → wywołanie POST lub PATCH

- **Obsługiwana walidacja**: 
  - Real-time validation przez Zod
  - Walidacja URL dla logo_url
  - Walidacja founded_year (>= 1800, <= current year)

- **Typy**: 
  - DTO: `CreateClubCommand`, `UpdateClubCommand`

### LeagueForm

- **Opis**: Prosty formularz dodawania/edycji ligi.

- **Główne elementy**: 
  - Pola: name, country_code (dropdown)
  - Przyciski: "Zapisz", "Anuluj"

- **Obsługiwane interakcje**: 
  - Submit → wywołanie POST lub PATCH

- **Obsługiwana walidacja**: 
  - Real-time validation przez Zod

- **Typy**: 
  - DTO: `CreateLeagueCommand`, `UpdateLeagueCommand`

### SeasonsLeaguesForm

- **Opis**: Formularz zarządzania powiązaniami klub-liga-sezon.

- **Główne elementy**: 
  - Dropdown: club_id (wybór klubu)
  - Dropdown: league_id (wybór ligi)
  - Input: season (format YYYY/YYYY+1)
  - Przyciski: "Dodaj", "Anuluj"

- **Obsługiwane interakcje**: 
  - Submit → utworzenie powiązania

- **Obsługiwana walidacja**: 
  - Walidacja formatu sezonu
  - Sprawdzenie czy klub nie jest już w innej lidze w tym sezonie

- **Typy**: 
  - DTO: `CreateSeasonLeagueCommand`

### ConfirmDialog

- **Opis**: Dialog potwierdzenia przed usunięciem rekordu.

- **Główne elementy**: 
  - Shadcn/ui `Dialog` component
  - Tytuł: "Potwierdzenie usunięcia"
  - Treść: "Czy na pewno chcesz usunąć {entityType} {entityName}?"
  - Przyciski: "Usuń", "Anuluj"

- **Obsługiwane interakcje**: 
  - Kliknięcie "Usuń" → wywołanie DELETE API
  - Kliknięcie "Anuluj" → zamknięcie dialogu

## 5. Typy

### Commands (Request DTOs)

```typescript
interface CreatePlayerCommand {
  name: string;
  surname: string;
  birthday?: string;
  height?: number;
  weight?: number;
  attack_reach?: number;
  block_reach?: number;
  country_code: string;
  position: PlayerPositionEnum;
  seasons?: PlayerSeasonInput[];
}

interface PlayerSeasonInput {
  season: string;
  club_id: string;
  jersey_number?: number;
  is_player_changed_the_club: boolean;
  club_in_season: number;
}

interface UpdatePlayerCommand {
  name?: string;
  surname?: string;
  birthday?: string;
  height?: number;
  weight?: number;
  attack_reach?: number;
  block_reach?: number;
  country_code?: string;
  position?: PlayerPositionEnum;
  seasons?: PlayerSeasonInput[];
}

interface CreateCoachCommand {
  name: string;
  surname: string;
  country_code: string;
  birthday?: string;
  player_id?: string;
  seasons?: CoachSeasonInput[];
}

interface CoachSeasonInput {
  season: string;
  club_id: string;
  role: number;
  club_in_season: number;
}

interface UpdateCoachCommand {
  name?: string;
  surname?: string;
  country_code?: string;
  birthday?: string;
  player_id?: string;
  seasons?: CoachSeasonInput[];
}

interface CreateClubCommand {
  name: string;
  country_code: string;
  city?: string;
  logo_url?: string;
  founded_year?: number;
}

interface UpdateClubCommand {
  name?: string;
  country_code?: string;
  city?: string;
  logo_url?: string;
  founded_year?: number;
}

interface CreateLeagueCommand {
  name: string;
  country_code: string;
}

interface UpdateLeagueCommand {
  name?: string;
  country_code?: string;
}

interface CreateSeasonLeagueCommand {
  club_id: string;
  league_id: string;
  season: string;
}
```

### Response DTOs

```typescript
interface AdminPlayerDetailDto {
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
  seasons: AdminPlayerSeasonDto[];
}

interface AdminPlayerSeasonDto {
  season: string;
  club_id: string;
  club_name: string;
  jersey_number: number | null;
  is_player_changed_the_club: boolean;
  club_in_season: number;
}

interface AdminCoachDetailDto {
  id: string;
  name: string;
  surname: string;
  country_code: string;
  birthday: string | null;
  player_id: string | null;
  seasons: AdminCoachSeasonDto[];
}

interface AdminCoachSeasonDto {
  season: string;
  club_id: string;
  club_name: string;
  role: number;
  role_name_pl: string;
  club_in_season: number;
}
```

## 6. Zarządzanie stanem

### React Query

- **Players**:
  - Query: `useAdminPlayers(page, filters)` → `GET /admin/players`
  - Mutation: `useCreatePlayer()` → `POST /admin/players`
  - Mutation: `useUpdatePlayer()` → `PATCH /admin/players/{id}`
  - Mutation: `useDeletePlayer()` → `DELETE /admin/players/{id}`
  - Query: `useAdminPlayerDetail(id)` → `GET /admin/players/{id}` (with seasons)

- **Coaches**:
  - Query: `useAdminCoaches(page, filters)`
  - Mutation: `useCreateCoach()`, `useUpdateCoach()`, `useDeleteCoach()`
  - Query: `useAdminCoachDetail(id)`

- **Clubs**:
  - Query: `useAdminClubs(page, filters)`
  - Mutation: `useCreateClub()`, `useUpdateClub()`, `useDeleteClub()`

- **Leagues**:
  - Query: `useAdminLeagues(page, filters)`
  - Mutation: `useCreateLeague()`, `useUpdateLeague()`, `useDeleteLeague()`

- **Seasons-Leagues**:
  - Query: `useAdminSeasonsLeagues(filters)`
  - Mutation: `useCreateSeasonLeague()`, `useDeleteSeasonLeague()`

### Stan lokalny

- `activeTab`: 'players' | 'coaches' | 'clubs' | 'leagues' | 'seasons-leagues'
- `isFormOpen`: boolean
- `editingEntity`: Entity | null
- `confirmDelete`: { isOpen: boolean; entityId: string | null; entityName: string }

## 7. Integracja API

### Players Endpoints

- `GET /api/v1/admin/players?page={page}&page_size={size}`
- `GET /api/v1/admin/players/{id}`
- `POST /api/v1/admin/players`
- `PATCH /api/v1/admin/players/{id}`
- `DELETE /api/v1/admin/players/{id}`

### Coaches Endpoints

- `GET /api/v1/admin/coaches?page={page}&page_size={size}`
- `GET /api/v1/admin/coaches/{id}`
- `POST /api/v1/admin/coaches`
- `PATCH /api/v1/admin/coaches/{id}`
- `DELETE /api/v1/admin/coaches/{id}`

### Clubs Endpoints

- `GET /api/v1/admin/clubs?page={page}&page_size={size}`
- `GET /api/v1/admin/clubs/{id}`
- `POST /api/v1/admin/clubs`
- `PATCH /api/v1/admin/clubs/{id}`
- `DELETE /api/v1/admin/clubs/{id}`

### Leagues Endpoints

- `GET /api/v1/admin/leagues?page={page}&page_size={size}`
- `GET /api/v1/admin/leagues/{id}`
- `POST /api/v1/admin/leagues`
- `PATCH /api/v1/admin/leagues/{id}`
- `DELETE /api/v1/admin/leagues/{id}`

### Seasons-Leagues Endpoints

- `GET /api/v1/admin/seasons-leagues?club_id={id}&league_id={id}&season={season}&page={page}`
- `POST /api/v1/admin/seasons-leagues`
- `DELETE /api/v1/admin/seasons-leagues/{club_id}/{league_id}/{season}`

### Pomocnicze Endpoints

- `GET /api/v1/clubs` (dla dropdown wyboru klubów)
- `GET /api/v1/leagues` (dla dropdown wyboru lig)
- `GET /api/v1/coach-roles` (dla dropdown wyboru ról trenerskich)

## 8. Interakcje użytkownika

### Przełączanie zakładek

- **Akcja**: Kliknięcie w zakładkę
- **Rezultat**: Zmiana widoku listy na wybraną encję

### Dodawanie rekordu

- **Akcja**: Kliknięcie "Dodaj"
- **Rezultat**: 
  - Otwarcie formularza (modal lub slide-in panel)
  - Wypełnienie formularza
  - Submit → wywołanie POST API
  - Toast notification po sukcesie
  - Odświeżenie listy (invalidate query)

### Edycja rekordu

- **Akcja**: Kliknięcie "Edytuj"
- **Rezultat**: 
  - Pobranie szczegółów encji (z powiązaniami dla zawodników/trenerów)
  - Otwarcie formularza z wypełnionymi danymi
  - Edycja danych (w tym zmiana klubu w dropdown dla powiązań)
  - Submit → wywołanie PATCH API
  - Toast notification po sukcesie
  - Odświeżenie listy

### Usuwanie rekordu

- **Akcja**: Kliknięcie "Usuń"
- **Rezultat**: 
  - Otwarcie dialogu potwierdzenia
  - Potwierdzenie → wywołanie DELETE API
  - Toast notification po sukcesie
  - Odświeżenie listy

### Zarządzanie powiązaniami sezon-klub w formularzu

- **Akcja**: Zmiana klubu w dropdown dla powiązania zawodnika
- **Rezultat**: Aktualizacja `club_id` w powiązaniu, które zostanie zapisane przy submit

## 9. Warunki i walidacja

### Autoryzacja

- Sprawdzenie `isAdmin()` → 403 jeśli nie admin
- Przekierowanie na login jeśli brak autentykacji

### Walidacja Players

- `name`, `surname`: wymagane, max 100 znaków
- `height`: opcjonalne, 0 < height <= 400
- `weight`: opcjonalne, 0 < weight <= 300
- `attack_reach`, `block_reach`: opcjonalne, 0 < value <= 400
- `country_code`: wymagane, 2 litery uppercase
- `position`: wymagane, enum
- `seasons`: opcjonalne, walidacja formatu sezonu

### Walidacja Coaches

- Podobne do Players
- `player_id`: opcjonalne, musi być poprawnym UUID i istnieć w bazie
- `role`: wymagane w powiązaniach, 1-8

### Walidacja Clubs

- `name`: wymagane, max 200 znaków
- `country_code`: wymagane, 2 litery
- `city`: opcjonalne, max 100 znaków
- `logo_url`: opcjonalne, poprawny URL
- `founded_year`: opcjonalne, >= 1800 i <= current year

### Walidacja Leagues

- `name`: wymagane, max 200 znaków
- `country_code`: wymagane, 2 litery

### Walidacja Seasons-Leagues

- `club_id`, `league_id`: wymagane, poprawne UUID
- `season`: wymagane, format YYYY/YYYY+1
- Sprawdzenie czy klub nie jest już w innej lidze w tym sezonie → 409

## 10. Obsługa błędów

### Błędy API

- 400 → wyświetlenie błędów walidacji w formularzu
- 403 → przekierowanie na stronę główną z komunikatem
- 404 → toast notification "Rekord nie znaleziony"
- 409 → toast notification "Konflikt danych" (np. klub już w lidze)
- 500 → toast notification "Błąd serwera"

### Błędy walidacji

- Inline errors w formularzach
- Podświetlanie pól z błędami

### Edge cases

- Usuwanie klubu z powiązaniami → błąd 400 z komunikatem
- Usuwanie ligi z powiązaniami → błąd 400
- Brak danych w liście → EmptyState z przyciskiem "Dodaj pierwszy rekord"

## 11. Kroki implementacji

1. Utworzenie typów Commands i Response DTOs w `src/types.ts`
2. Utworzenie komponentu `AdminDataManagement` z zakładkami
3. Utworzenie komponentu `EntityTabs`
4. Utworzenie komponentu `EntityList` (reusable dla wszystkich encji)
5. Utworzenie komponentu `PlayerForm` z obsługą powiązań sezon-klub
6. Utworzenie komponentu `CoachForm` z obsługą powiązań sezon-klub-rola
7. Utworzenie komponentu `ClubForm` (prosty formularz)
8. Utworzenie komponentu `LeagueForm` (prosty formularz)
9. Utworzenie komponentu `SeasonsLeaguesForm`
10. Utworzenie komponentu `ConfirmDialog` (reusable)
11. Utworzenie hooków React Query dla każdej encji
12. Utworzenie strony `admin/data.astro`
13. Dodanie middleware do sprawdzania uprawnień admin
14. Testowanie wszystkich operacji CRUD dla każdej encji
15. Testowanie walidacji i obsługi błędów

