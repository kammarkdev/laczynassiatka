# API Endpoints Implementation Plan - Complete Guide

Ten dokument zawiera szczegółowe plany wdrożenia dla wszystkich endpointów REST API zgodnie ze specyfikacją w `.ai/api-plan.md`.

---

# Spis treści

1. [Players Endpoints](#1-players-endpoints)
2. [Coaches Endpoints](#2-coaches-endpoints)
3. [Coach Roles Endpoints](#3-coach-roles-endpoints)
4. [Leagues Endpoints](#4-leagues-endpoints)
5. [Clubs Endpoints](#5-clubs-endpoints)
6. [Club Roster Endpoints](#6-club-roster-endpoints)
7. [Seasons Endpoints](#7-seasons-endpoints)
8. [Auth & Users Endpoints](#8-auth--users-endpoints)
9. [Favorite Clubs Endpoints](#9-favorite-clubs-endpoints)
10. [User Submissions Endpoints](#10-user-submissions-endpoints)
11. [AI Logs Endpoints](#11-ai-logs-endpoints)
12. [Admin Data Management Endpoints (CRUD)](#12-admin-data-management-endpoints-crud)

---

# 1. Players Endpoints

## 1.1 GET /api/v1/players (List players)

### Przegląd

Endpoint zwraca paginowaną listę zawodników z opcjonalnym filtrowaniem i sortowaniem.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/players`
- **Dostęp**: publiczny (anon + authenticated), tylko odczyt
- **Źródło danych**: tabela `public.player` (+ opcjonalnie filtr przez `public.players_seasons`)

### Szczegóły żądania

**Parametry zapytania**:

- `page` (integer, default `1`, min `1`)
- `page_size` (integer, default `20`, max `100`)
- `country_code` (string, ISO 3166‑1 alpha‑2)
- `position` (string, jedna z wartości enum `player_position`)
- `surname` (string, dopasowanie częściowe, case‑insensitive)
- `club_id` (uuid; gdy podane **wymaga `season`**)
- `season` (string w formacie `YYYY/YYYY+1`, używane z `club_id`)
- `sort` (`surname_asc | surname_desc | birthday_desc`)

**Walidacja**:

- Jeśli `club_id` jest podane, a `season` brak → **400**
- `season` musi spełniać format `YYYY/YYYY+1` → **400**
- `page`, `page_size` muszą być liczbami całkowitymi w zakresie → **400**
- `position` musi być wartością z `player_position` → **400**

### Wykorzystywane typy

- `PlayerDto`, `ListPlayersResponseDto`, `PaginationMeta`
- `PlayerRow`, `PlayersSeasonsRow`, `PlayerPositionEnum`

### Szczegóły odpowiedzi

**200 OK**: `ListPlayersResponseDto`

**400 Bad Request**: nieprawidłowe parametry

```json
{ "error": "invalid_query", "message": "Invalid season format, expected YYYY/YYYY+1." }
```

**500 Internal Server Error**: błąd Supabase/nieoczekiwany błąd

### Przepływ danych

1. **Routing**: `src/pages/api/v1/players.ts`
   - `export const prerender = false`
   - `export async function GET({ url, locals }: APIContext)`
   - używać `locals.supabase` (middleware)

2. **Walidacja Zod**:
   - `page`: `z.coerce.number().int().min(1).default(1)`
   - `page_size`: `z.coerce.number().int().min(1).max(100).default(20)`
   - `country_code`: `z.string().length(2).optional()`
   - `position`: `z.enum([...])` z `PlayerPositionEnum`
   - `club_id`: `z.string().uuid().optional()`
   - `season`: `z.string().regex(/^[0-9]{4}\/[0-9]{4}$/).refine(...)`
   - `sort`: `z.enum(['surname_asc','surname_desc','birthday_desc']).optional().default('surname_asc')`
   - reguła: `club_id` ⇒ `season` wymagane

3. **Serwis**: `src/lib/services/players.service.ts`
   - `listPlayers(supabase, params)` → `ListPlayersResponseDto`
   - budowa query Supabase z filtrami, sortowaniem, paginacją
   - dla `club_id + season`: join z `players_seasons` przez `.select('..., players_seasons!inner(...)')`

4. **Query Supabase**:
   - podstawowa: `supabase.from('player').select('*', { count: 'exact' })`
   - filtry: `.eq('country_code', ...)`, `.eq('position', ...)`, `.ilike('surname', ...)`
   - sort: `.order('surname', { ascending: ... })`
   - paginacja: `.range((page-1)*page_size, page*page_size-1)`

### Bezpieczeństwo

- RLS: public SELECT na `player`
- Rate limiting: 100 req/min/IP (anon), 200 req/min (authenticated)
- Input hardening: max długość `surname` (100), whitelist `sort`

### Obsługa błędów

- **400**: `page` < 1, `page_size` > 100, `position` spoza enum, `club_id` bez `season`, `season` niepoprawny format
- **500**: błąd Supabase, nieoczekiwany wyjątek

### Wydajność

- Indeksy: `idx_player_surname`, `idx_player_country_code`, `idx_players_seasons_club_season`
- Paginacja zawsze ograniczona, `count: 'exact'` (można zmienić na `'planned'` jeśli kosztowne)

### Kroki implementacji

1. Utwórz serwis `src/lib/services/players.service.ts` z funkcją `listPlayers`
2. Dodaj walidację Zod w routcie
3. Utwórz endpoint `src/pages/api/v1/players.ts`
4. Obsłuż błędy (ZodError → 400, Supabase error → 500)
5. Smoke testy

---

## 1.2 GET /api/v1/players/{player_id}

### Przegląd

Zwraca szczegóły pojedynczego zawodnika.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/players/{player_id}`
- **Dostęp**: publiczny (anon + authenticated)
- **Źródło danych**: tabela `public.player`

### Szczegóły żądania

**Path parameters**:

- `player_id` (uuid, wymagane)

**Walidacja**:

- `player_id` musi być poprawnym UUID → **400**

### Wykorzystywane typy

- `PlayerDto`, `GetPlayerResponseDto`
- `PlayerRow`

### Szczegóły odpowiedzi

**200 OK**: `GetPlayerResponseDto` (identyczne z `PlayerDto`)

**400 Bad Request**: niepoprawny UUID

```json
{ "error": "invalid_query", "message": "Invalid player_id format." }
```

**404 Not Found**: zawodnik nie istnieje

```json
{ "error": "not_found", "message": "Player not found." }
```

**500 Internal Server Error**: błąd Supabase

### Przepływ danych

1. **Routing**: `src/pages/api/v1/players/[player_id].ts`
   - `export const prerender = false`
   - `export async function GET({ params, locals }: APIContext)`
   - używać `locals.supabase`

2. **Walidacja Zod**:
   - `player_id`: `z.string().uuid()`

3. **Serwis**: `src/lib/services/players.service.ts`
   - `getPlayerById(supabase, playerId)` → `PlayerDto | null`
   - `supabase.from('player').select('*').eq('id', playerId).single()`

4. **Mapowanie**: `PlayerRow` → `PlayerDto` (bezpośrednie mapowanie)

### Bezpieczeństwo

- RLS: public SELECT na `player`
- Rate limiting: jak wyżej

### Obsługa błędów

- **400**: niepoprawny UUID
- **404**: `data === null` z Supabase
- **500**: błąd Supabase

### Wydajność

- Indeks PK na `player.id` (automatyczny)

### Kroki implementacji

1. Dodaj funkcję `getPlayerById` do `players.service.ts`
2. Utwórz endpoint `src/pages/api/v1/players/[player_id].ts`
3. Walidacja UUID, obsługa 404/500

---

## 1.3 GET /api/v1/players/{player_id}/history

### Przegląd

Zwraca chronologiczną historię klubów zawodnika.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/players/{player_id}/history`
- **Dostęp**: publiczny (anon + authenticated)
- **Źródło danych**: `public.players_seasons` + `public.clubs` + `public.seasons_leagues` + `public.leagues`

### Szczegóły żądania

**Path parameters**:

- `player_id` (uuid, wymagane)

**Query parameters**:

- `order` (`desc` default, lub `asc`)

**Walidacja**:

- `player_id` musi być poprawnym UUID → **400**
- `order` musi być `'asc'` lub `'desc'` → **400**

### Wykorzystywane typy

- `PlayerHistoryResponseDto`, `PlayerHistoryEntryDto`
- `PlayerRow`, `PlayersSeasonsRow`, `ClubRow`, `LeagueRow`, `SeasonsLeaguesRow`

### Szczegóły odpowiedzi

**200 OK**: `PlayerHistoryResponseDto`

**400 Bad Request**: niepoprawny UUID lub `order`

**404 Not Found**: zawodnik nie istnieje lub brak historii

```json
{ "error": "not_found", "message": "Player history not found." }
```

**500 Internal Server Error**: błąd Supabase

### Przepływ danych

1. **Routing**: `src/pages/api/v1/players/[player_id]/history.ts`
   - `export const prerender = false`
   - `export async function GET({ params, url, locals }: APIContext)`

2. **Walidacja Zod**:
   - `player_id`: `z.string().uuid()`
   - `order`: `z.enum(['asc', 'desc']).optional().default('desc')`

3. **Serwis**: `src/lib/services/players.service.ts`
   - `getPlayerHistory(supabase, playerId, order)` → `PlayerHistoryResponseDto | null`
   - Query z joinami:
     ```typescript
     supabase
       .from("players_seasons")
       .select(
         `
         club_id,
         season,
         jersey_number,
         is_player_changed_the_club,
         club_in_season,
         clubs!inner(name),
         seasons_leagues!inner(league_id, leagues!inner(id, name))
       `
       )
       .eq("player_id", playerId)
       .order("season", { ascending: order === "asc" });
     ```
   - Mapowanie do `PlayerHistoryEntryDto` z agregacją `league_ids` i `league_names`

4. **Weryfikacja istnienia zawodnika**: przed zwróceniem historii sprawdź czy `player` istnieje (lub zwróć 404 jeśli brak rekordów)

### Bezpieczeństwo

- RLS: public SELECT na wszystkich tabelach
- Rate limiting: jak wyżej

### Obsługa błędów

- **400**: niepoprawny UUID lub `order`
- **404**: brak zawodnika lub brak rekordów w `players_seasons`
- **500**: błąd Supabase

### Wydajność

- Indeks: `idx_players_seasons_player_season (player_id, season DESC)` - optymalny dla tego zapytania
- Unikaj N+1: użyj joinów w jednym query

### Kroki implementacji

1. Dodaj funkcję `getPlayerHistory` do `players.service.ts`
2. Utwórz endpoint `src/pages/api/v1/players/[player_id]/history.ts`
3. Implementuj join z `clubs` i `seasons_leagues` + `leagues`
4. Agreguj `league_ids` i `league_names` w mapowaniu
5. Obsługa 404/500

---

# 2. Coaches Endpoints

## 2.1 GET /api/v1/coaches (List coaches)

### Przegląd

Endpoint zwraca paginowaną listę trenerów z opcjonalnym filtrowaniem.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/coaches`
- **Dostęp**: publiczny (anon + authenticated)
- **Źródło danych**: tabela `public.coach` (+ opcjonalnie filtr przez `public.coaches_seasons`)

### Szczegóły żądania

**Parametry zapytania**:

- `page`, `page_size` (jak w `/players`)
- `country_code` (string)
- `surname` (string, partial match)
- `club_id` (uuid, z `season`)
- `season` (string, `YYYY/YYYY+1`)

**Walidacja**: analogiczna do `/players`

### Wykorzystywane typy

- `CoachDto`, `ListCoachesResponseDto`, `PaginationMeta`
- `CoachRow`, `CoachesSeasonsRow`

### Szczegóły odpowiedzi

**200 OK**: `ListCoachesResponseDto`

**400 Bad Request**: nieprawidłowe parametry

**500 Internal Server Error**: błąd Supabase

### Przepływ danych

1. **Routing**: `src/pages/api/v1/coaches.ts`
2. **Walidacja Zod**: podobna do `/players`, bez `position` i `sort`
3. **Serwis**: `src/lib/services/coaches.service.ts`
   - `listCoaches(supabase, params)` → `ListCoachesResponseDto`
   - dla `club_id + season`: join z `coaches_seasons`

### Bezpieczeństwo

- RLS: public SELECT na `coach`
- Rate limiting: jak wyżej

### Obsługa błędów

- **400**: nieprawidłowe parametry
- **500**: błąd Supabase

### Wydajność

- Indeksy: `idx_coach_surname`, `idx_coaches_seasons_club_season`

### Kroki implementacji

1. Utwórz serwis `src/lib/services/coaches.service.ts`
2. Dodaj walidację Zod
3. Utwórz endpoint `src/pages/api/v1/coaches.ts`
4. Obsługa błędów

---

## 2.2 GET /api/v1/coaches/{coach_id}

### Przegląd

Zwraca szczegóły pojedynczego trenera.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/coaches/{coach_id}`
- **Dostęp**: publiczny

### Szczegóły żądania

**Path parameters**:

- `coach_id` (uuid, wymagane)

### Wykorzystywane typy

- `CoachDto`, `GetCoachResponseDto`

### Szczegóły odpowiedzi

**200 OK**: `GetCoachResponseDto`

**404 Not Found**: trener nie istnieje

**500 Internal Server Error**: błąd Supabase

### Przepływ danych

1. **Routing**: `src/pages/api/v1/coaches/[coach_id].ts`
2. **Walidacja Zod**: `coach_id`: `z.string().uuid()`
3. **Serwis**: `getCoachById(supabase, coachId)` → `CoachDto | null`

### Kroki implementacji

1. Dodaj `getCoachById` do `coaches.service.ts`
2. Utwórz endpoint
3. Obsługa 404/500

---

## 2.3 GET /api/v1/coaches/{coach_id}/history

### Przegląd

Zwraca historię klubów trenera.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/coaches/{coach_id}/history`
- **Dostęp**: publiczny

### Szczegóły żądania

**Path parameters**:

- `coach_id` (uuid)

### Wykorzystywane typy

- `CoachHistoryResponseDto`, `CoachHistoryEntryDto`
- `CoachRow`, `CoachesSeasonsRow`, `ClubRow`, `CoachRoleRow`

### Szczegóły odpowiedzi

**200 OK**: `CoachHistoryResponseDto`

**404 Not Found**: trener nie istnieje lub brak historii

### Przepływ danych

1. **Routing**: `src/pages/api/v1/coaches/[coach_id]/history.ts`
2. **Serwis**: `getCoachHistory(supabase, coachId)` → `CoachHistoryResponseDto | null`
   - Query z joinami: `coaches_seasons` + `clubs` + `coach_roles`
   - Mapowanie do `CoachHistoryEntryDto` z `role: CoachRoleDto`

### Wydajność

- Indeks: `idx_coaches_seasons_coach_season (coach_id, season DESC)`

### Kroki implementacji

1. Dodaj `getCoachHistory` do `coaches.service.ts`
2. Utwórz endpoint z joinami
3. Mapowanie z `coach_roles`

---

# 3. Coach Roles Endpoints

## 3.1 GET /api/v1/coach-roles

### Przegląd

Zwraca statyczne dane referencyjne ról trenerskich.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/coach-roles`
- **Dostęp**: publiczny
- **Źródło danych**: tabela `public.coach_roles`

### Szczegóły żądania

Brak parametrów.

### Wykorzystywane typy

- `ListCoachRolesResponseDto`, `CoachRoleDto`
- `CoachRoleRow`

### Szczegóły odpowiedzi

**200 OK**: `ListCoachRolesResponseDto`

**500 Internal Server Error**: błąd Supabase

### Przepływ danych

1. **Routing**: `src/pages/api/v1/coach-roles.ts`
2. **Serwis**: `src/lib/services/coach-roles.service.ts`
   - `listCoachRoles(supabase)` → `ListCoachRolesResponseDto`
   - `supabase.from('coach_roles').select('*').order('role_code')`

### Bezpieczeństwo

- RLS: public SELECT
- Cache: rozważ cache (dane statyczne, rzadko się zmieniają)

### Wydajność

- Tabela mała (8 rekordów), cache na poziomie edge/CDN

### Kroki implementacji

1. Utwórz serwis `coach-roles.service.ts`
2. Utwórz endpoint
3. Rozważ cache headers (`Cache-Control: public, max-age=3600`)

---

# 4. Leagues Endpoints

## 4.1 GET /api/v1/leagues

### Przegląd

Zwraca listę lig z opcjonalnym filtrowaniem.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/leagues`
- **Dostęp**: publiczny
- **Źródło danych**: `public.leagues` + `public.seasons_leagues` (dla `seasons`)

### Szczegóły żądania

**Query parameters**:

- `country_code` (optional)
- `season` (optional; jeśli podane, zwraca tylko ligi z klubami w tym sezonie)

### Wykorzystywane typy

- `ListLeaguesResponseDto`, `LeagueWithSeasonsDto`
- `LeagueRow`, `SeasonsLeaguesRow`

### Szczegóły odpowiedzi

**200 OK**: `ListLeaguesResponseDto`

**400 Bad Request**: niepoprawny format `season`

**500 Internal Server Error**: błąd Supabase

### Przepływ danych

1. **Routing**: `src/pages/api/v1/leagues.ts`
2. **Walidacja Zod**:
   - `country_code`: `z.string().length(2).optional()`
   - `season`: `z.string().regex(/^[0-9]{4}\/[0-9]{4}$/).refine(...).optional()`
3. **Serwis**: `src/lib/services/leagues.service.ts`
   - `listLeagues(supabase, params)` → `ListLeaguesResponseDto`
   - Jeśli `season`: join z `seasons_leagues` i filtrowanie
   - Agregacja `seasons` z `seasons_leagues` dla każdej ligi

### Wydajność

- Indeks: `idx_seasons_leagues_season_league`
- Agregacja `seasons` może być kosztowna - rozważ cache

### Kroki implementacji

1. Utwórz serwis `leagues.service.ts`
2. Implementuj agregację `seasons`
3. Utwórz endpoint z filtrowaniem

---

## 4.2 GET /api/v1/leagues/{league_id}

### Przegląd

Zwraca szczegóły pojedynczej ligi.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/leagues/{league_id}`
- **Dostęp**: publiczny

### Szczegóły odpowiedzi

**200 OK**: `GetLeagueResponseDto` (identyczne z `LeagueRow`)

**404 Not Found**: liga nie istnieje

### Kroki implementacji

1. Dodaj `getLeagueById` do `leagues.service.ts`
2. Utwórz endpoint `src/pages/api/v1/leagues/[league_id].ts`

---

## 4.3 GET /api/v1/leagues/{league_id}/clubs

### Przegląd

Zwraca listę klubów w lidze dla danego sezonu.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/leagues/{league_id}/clubs`
- **Dostęp**: publiczny

### Szczegóły żądania

**Path parameters**:

- `league_id` (uuid)

**Query parameters**:

- `season` (string, wymagane, `YYYY/YYYY+1`)

### Wykorzystywane typy

- `LeagueClubsInSeasonResponseDto`, `LeagueClubInSeasonDto`
- `LeagueRow`, `ClubRow`, `SeasonsLeaguesRow`

### Szczegóły odpowiedzi

**200 OK**: `LeagueClubsInSeasonResponseDto`

**400 Bad Request**: brak `season` lub niepoprawny format

**404 Not Found**: liga nie istnieje

### Przepływ danych

1. **Routing**: `src/pages/api/v1/leagues/[league_id]/clubs.ts`
2. **Walidacja Zod**:
   - `league_id`: `z.string().uuid()`
   - `season`: `z.string().regex(...).refine(...)` (wymagane)
3. **Serwis**: `getLeagueClubsInSeason(supabase, leagueId, season)`
   - Query: `seasons_leagues` + `clubs` gdzie `league_id` i `season`
   - Mapowanie do `LeagueClubInSeasonDto`

### Wydajność

- Indeks: `idx_seasons_leagues_season_league`

### Kroki implementacji

1. Dodaj funkcję do `leagues.service.ts`
2. Utwórz endpoint z walidacją `season`
3. Join z `clubs`

---

# 5. Clubs Endpoints

## 5.1 GET /api/v1/clubs

### Przegląd

Zwraca paginowaną listę klubów z filtrowaniem.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/clubs`
- **Dostęp**: publiczny

### Szczegóły żądania

**Query parameters**:

- `country_code` (optional)
- `league_id` (optional, z `season`)
- `season` (optional)
- `search` (string, partial name match)
- `page`, `page_size`

### Wykorzystywane typy

- `ListClubsResponseDto`, `ClubDto`
- `ClubRow`, `SeasonsLeaguesRow`

### Szczegóły odpowiedzi

**200 OK**: `ListClubsResponseDto`

**400 Bad Request**: nieprawidłowe parametry

### Przepływ danych

1. **Routing**: `src/pages/api/v1/clubs.ts`
2. **Walidacja Zod**: standardowa paginacja + filtry
3. **Serwis**: `src/lib/services/clubs.service.ts`
   - `listClubs(supabase, params)` → `ListClubsResponseDto`
   - `search`: `.ilike('name', ...)`
   - `league_id + season`: join z `seasons_leagues`

### Wydajność

- Indeksy: `idx_clubs_country_code`, `idx_clubs_name`, `idx_seasons_leagues_club_season`

### Kroki implementacji

1. Utwórz serwis `clubs.service.ts`
2. Implementuj filtrowanie i search
3. Utwórz endpoint

---

## 5.2 GET /api/v1/clubs/{club_id}

### Przegląd

Zwraca szczegóły pojedynczego klubu.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/clubs/{club_id}`
- **Dostęp**: publiczny

### Szczegóły odpowiedzi

**200 OK**: `GetClubResponseDto` (identyczne z `ClubDto`)

**404 Not Found**: klub nie istnieje

### Kroki implementacji

1. Dodaj `getClubById` do `clubs.service.ts`
2. Utwórz endpoint `src/pages/api/v1/clubs/[club_id].ts`

---

## 5.3 GET /api/v1/clubs/{club_id}/seasons

### Przegląd

Zwraca listę sezonów, dla których klub ma skład lub powiązanie ligowe.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/clubs/{club_id}/seasons`
- **Dostęp**: publiczny

### Wykorzystywane typy

- `ClubSeasonsResponseDto`
- `ClubRow`, `SeasonsLeaguesRow`, `PlayersSeasonsRow`, `CoachesSeasonsRow`

### Szczegóły odpowiedzi

**200 OK**: `ClubSeasonsResponseDto`

**404 Not Found**: klub nie istnieje

### Przepływ danych

1. **Routing**: `src/pages/api/v1/clubs/[club_id]/seasons.ts`
2. **Serwis**: `getClubSeasons(supabase, clubId)`
   - UNION lub osobne query z `players_seasons`, `coaches_seasons`, `seasons_leagues`
   - Agregacja unikalnych `season` wartości
   - Sortowanie DESC (najnowsze pierwsze)

### Wydajność

- Indeksy: `idx_players_seasons_club_season`, `idx_coaches_seasons_club_season`, `idx_seasons_leagues_club_season`

### Kroki implementacji

1. Dodaj funkcję do `clubs.service.ts`
2. Implementuj agregację z trzech tabel
3. Utwórz endpoint

---

# 6. Club Roster Endpoints

## 6.1 GET /api/v1/clubs/{club_id}/roster

### Przegląd

Zwraca pełny skład klubu (zawodnicy + staff) dla danego sezonu.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/clubs/{club_id}/roster`
- **Dostęp**: publiczny

### Szczegóły żądania

**Path parameters**:

- `club_id` (uuid)

**Query parameters**:

- `season` (string, wymagane, `YYYY/YYYY+1`)
- `include_staff` (boolean, default `true`)
- `sort` (`jersey_number_asc` default, lub `surname_asc`)

### Wykorzystywane typy

- `ClubRosterResponseDto`, `ClubRosterPlayerDto`, `ClubRosterCoachDto`
- `ClubRow`, `PlayerRow`, `CoachRow`, `PlayersSeasonsRow`, `CoachesSeasonsRow`, `LeagueRow`, `SeasonsLeaguesRow`, `CoachRoleRow`

### Szczegóły odpowiedzi

**200 OK**: `ClubRosterResponseDto`

**400 Bad Request**: brak `season` lub niepoprawny format

**404 Not Found**: klub nie istnieje lub brak składu dla sezonu

### Przepływ danych

1. **Routing**: `src/pages/api/v1/clubs/[club_id]/roster.ts`
2. **Walidacja Zod**:
   - `club_id`: `z.string().uuid()`
   - `season`: `z.string().regex(...).refine(...)` (wymagane)
   - `include_staff`: `z.coerce.boolean().default(true)`
   - `sort`: `z.enum(['jersey_number_asc', 'surname_asc']).default('jersey_number_asc')`
3. **Serwis**: `src/lib/services/clubs.service.ts`
   - `getClubRoster(supabase, clubId, season, includeStaff, sort)` → `ClubRosterResponseDto | null`
   - Query dla zawodników:
     ```typescript
     supabase
       .from("players_seasons")
       .select(
         `
         player_id,
         jersey_number,
         is_player_changed_the_club,
         club_in_season,
         player!inner(*)
       `
       )
       .eq("club_id", clubId)
       .eq("season", season)
       .order("jersey_number", { ascending: true, nullsLast: true });
     ```
   - Query dla staff (jeśli `include_staff`):
     ```typescript
     supabase
       .from("coaches_seasons")
       .select(
         `
         coach_id,
         club_in_season,
         role,
         coach!inner(*),
         coach_roles!inner(name_pl)
       `
       )
       .eq("club_id", clubId)
       .eq("season", season)
       .order("role", { ascending: true });
     ```
   - Query dla ligi:
     ```typescript
     supabase
       .from("seasons_leagues")
       .select("league_id, leagues!inner(id, name, country_code)")
       .eq("club_id", clubId)
       .eq("season", season)
       .maybeSingle();
     ```
   - Mapowanie do DTO z sortowaniem

### Bezpieczeństwo

- RLS: public SELECT
- Rate limiting: jak wyżej

### Obsługa błędów

- **400**: brak `season`, niepoprawny format
- **404**: klub nie istnieje lub brak rekordów w `players_seasons` dla sezonu
- **500**: błąd Supabase

### Wydajność

- Indeksy: `idx_players_seasons_club_season`, `idx_coaches_seasons_club_season`, `idx_players_seasons_jersey_number`
- Unikaj N+1: użyj joinów w jednym query dla każdej grupy (players, staff, league)

### Kroki implementacji

1. Dodaj `getClubRoster` do `clubs.service.ts`
2. Implementuj trzy query (players, staff, league) z joinami
3. Mapowanie do DTO z obsługą sortowania
4. Utwórz endpoint z walidacją
5. Obsługa 404 (brak players_seasons dla sezonu)

---

# 7. Seasons Endpoints

## 7.1 GET /api/v1/seasons

### Przegląd

Zwraca listę wszystkich sezonów obecnych w systemie.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/seasons`
- **Dostęp**: publiczny
- **Źródło danych**: agregacja z `players_seasons`, `coaches_seasons`, `seasons_leagues`

### Szczegóły odpowiedzi

**200 OK**: `ListSeasonsResponseDto`

**500 Internal Server Error**: błąd Supabase

### Przepływ danych

1. **Routing**: `src/pages/api/v1/seasons.ts`
2. **Serwis**: `src/lib/services/seasons.service.ts`
   - `listSeasons(supabase)` → `ListSeasonsResponseDto`
   - Trzy query: `SELECT DISTINCT season FROM players_seasons UNION SELECT DISTINCT season FROM coaches_seasons UNION SELECT DISTINCT season FROM seasons_leagues`
   - Sortowanie DESC (najnowsze pierwsze)

### Wydajność

- Cache: dane zmieniają się rzadko, rozważ cache (`Cache-Control: public, max-age=3600`)

### Kroki implementacji

1. Utwórz serwis `seasons.service.ts`
2. Implementuj UNION query lub trzy osobne query + deduplikacja
3. Utwórz endpoint z cache headers

---

# 8. Auth & Users Endpoints

## 8.1 GET /api/v1/me

### Przegląd

Zwraca profil aktualnie zalogowanego użytkownika.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/me`
- **Dostęp**: wymagana autentykacja (Supabase JWT)
- **Źródło danych**: `auth.users` (via Supabase SDK) + `public.users`

### Szczegóły odpowiedzi

**200 OK**: `MeResponseDto`

**401 Unauthorized**: brak tokenu lub niepoprawny token

**500 Internal Server Error**: błąd Supabase

### Przepływ danych

1. **Routing**: `src/pages/api/v1/me.ts`
2. **Autentykacja**:
   - Sprawdź `locals.supabase.auth.getUser()` lub użyj middleware do weryfikacji JWT
   - Jeśli brak użytkownika → **401**
3. **Serwis**: `src/lib/services/users.service.ts`
   - `getCurrentUserProfile(supabase)` → `MeResponseDto`
   - Pobierz dane z `auth.users` (via `supabase.auth.getUser()`)
   - Pobierz profil z `public.users` gdzie `id = authUser.id`
   - Połącz w `MeResponseDto`

### Bezpieczeństwo

- RLS: `users` table ma politykę SELECT tylko dla właściciela lub admina
- Weryfikacja JWT: użyj `supabase.auth.getUser()` lub middleware

### Obsługa błędów

- **401**: brak tokenu, niepoprawny token, wygasły token
- **500**: błąd Supabase

### Kroki implementacji

1. Utwórz middleware/auth helper do weryfikacji JWT (lub użyj istniejącego)
2. Utwórz serwis `users.service.ts` z `getCurrentUserProfile`
3. Utwórz endpoint z weryfikacją auth
4. Obsługa 401/500

---

# 9. Favorite Clubs Endpoints

## 9.1 GET /api/v1/me/favorite-clubs

### Przegląd

Zwraca listę ulubionych klubów aktualnego użytkownika.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/me/favorite-clubs`
- **Dostęp**: wymagana autentykacja
- **Źródło danych**: `public.favorite_clubs` + `public.clubs`

### Szczegóły odpowiedzi

**200 OK**: `ListMyFavoriteClubsResponseDto`

**401 Unauthorized**: brak autentykacji

### Przepływ danych

1. **Routing**: `src/pages/api/v1/me/favorite-clubs.ts`
2. **Autentykacja**: weryfikacja JWT (jak `/me`)
3. **Serwis**: `src/lib/services/favorite-clubs.service.ts`
   - `listMyFavoriteClubs(supabase, userId)` → `ListMyFavoriteClubsResponseDto`
   - Query z joinem:
     ```typescript
     supabase
       .from("favorite_clubs")
       .select("club_id, clubs!inner(id, name, country_code, city, logo_url)")
       .eq("user_id", userId);
     ```
   - Mapowanie do `FavoriteClubWithDetailsDto`

### Bezpieczeństwo

- RLS: `favorite_clubs` ma politykę SELECT tylko dla właściciela (`auth.uid() = user_id`)
- Upewnij się, że `userId` pochodzi z JWT, nie z parametrów

### Kroki implementacji

1. Utwórz serwis `favorite-clubs.service.ts`
2. Utwórz endpoint z weryfikacją auth
3. Join z `clubs`

---

## 9.2 POST /api/v1/me/favorite-clubs

### Przegląd

Dodaje klub do ulubionych aktualnego użytkownika.

- **Metoda**: `POST`
- **Ścieżka**: `/api/v1/me/favorite-clubs`
- **Dostęp**: wymagana autentykacja

### Szczegóły żądania

**Request Body**: `AddFavoriteClubCommand`

```json
{ "club_id": "uuid" }
```

**Walidacja**:

- `club_id` musi być poprawnym UUID → **400**
- Klub musi istnieć → **404**
- Klub nie może być już w ulubionych → **409**

### Szczegóły odpowiedzi

**201 Created**: `FavoriteClubDto`

**400 Bad Request**: niepoprawny `club_id`

**404 Not Found**: klub nie istnieje

**409 Conflict**: klub już w ulubionych

**401 Unauthorized**: brak autentykacji

### Przepływ danych

1. **Routing**: `src/pages/api/v1/me/favorite-clubs.ts`
2. **Walidacja Zod**:
   - `club_id`: `z.string().uuid()`
3. **Autentykacja**: weryfikacja JWT
4. **Serwis**: `addFavoriteClub(supabase, userId, clubId)`
   - Sprawdź czy klub istnieje: `supabase.from('clubs').select('id').eq('id', clubId).single()`
   - Jeśli nie istnieje → **404**
   - Sprawdź czy już w ulubionych: `supabase.from('favorite_clubs').select('*').eq('user_id', userId).eq('club_id', clubId).maybeSingle()`
   - Jeśli istnieje → **409**
   - Wstaw: `supabase.from('favorite_clubs').insert({ user_id: userId, club_id: clubId })`
   - Zwróć `FavoriteClubDto`

### Bezpieczeństwo

- RLS: `favorite_clubs` ma politykę INSERT tylko dla właściciela (`auth.uid() = user_id`)
- Walidacja: `userId` z JWT, nie z body

### Obsługa błędów

- **400**: niepoprawny UUID
- **404**: klub nie istnieje
- **409**: już w ulubionych (unique constraint violation)
- **401**: brak autentykacji

### Kroki implementacji

1. Dodaj `addFavoriteClub` do `favorite-clubs.service.ts`
2. Implementuj walidację istnienia klubu
3. Sprawdź duplikat przed insertem
4. Utwórz endpoint POST
5. Obsługa 201/400/404/409/401

---

## 9.3 DELETE /api/v1/me/favorite-clubs/{club_id}

### Przegląd

Usuwa klub z ulubionych aktualnego użytkownika.

- **Metoda**: `DELETE`
- **Ścieżka**: `/api/v1/me/favorite-clubs/{club_id}`
- **Dostęp**: wymagana autentykacja

### Szczegóły żądania

**Path parameters**:

- `club_id` (uuid)

### Szczegóły odpowiedzi

**204 No Content**: sukces

**404 Not Found**: klub nie jest w ulubionych

**401 Unauthorized**: brak autentykacji

### Przepływ danych

1. **Routing**: `src/pages/api/v1/me/favorite-clubs/[club_id].ts`
2. **Walidacja Zod**: `club_id`: `z.string().uuid()`
3. **Autentykacja**: weryfikacja JWT
4. **Serwis**: `removeFavoriteClub(supabase, userId, clubId)`
   - Usuń: `supabase.from('favorite_clubs').delete().eq('user_id', userId).eq('club_id', clubId)`
   - Sprawdź `count`: jeśli `count === 0` → **404**
   - Zwróć **204**

### Bezpieczeństwo

- RLS: `favorite_clubs` ma politykę DELETE tylko dla właściciela

### Kroki implementacji

1. Dodaj `removeFavoriteClub` do serwisu
2. Utwórz endpoint DELETE
3. Obsługa 204/404/401

---

# 10. User Submissions Endpoints

## 10.1 POST /api/v1/submissions

### Przegląd

Tworzy zgłoszenie brakującego składu przez użytkownika.

- **Metoda**: `POST`
- **Ścieżka**: `/api/v1/submissions`
- **Dostęp**: wymagana autentykacja

### Szczegóły żądania

**Request Body**: `CreateSubmissionCommand`

```json
{
  "submission_data": {
    "club": { "name": "...", "country_code": "PL" },
    "season": "2024/2025",
    "league": "PlusLiga",
    "players": [...]
  }
}
```

**Walidacja Zod**:

- `submission_data`: złożony schemat Zod zgodny z `MissingRosterSubmissionData`
- `season`: format `YYYY/YYYY+1` + drugi rok = pierwszy + 1
- `club.name`: string, max 200
- `club.country_code`: string, length 2
- `players`: array, każdy element z `name`, `surname`, `position` (enum), opcjonalnie `jersey_number`

### Szczegóły odpowiedzi

**201 Created**: `CreateSubmissionResponseDto`

**400 Bad Request**: niepoprawny schemat JSON lub format `season`

```json
{ "error": "invalid_submission", "message": "Field 'season' must be in format YYYY/YYYY+1." }
```

**401 Unauthorized**: brak autentykacji

**429 Too Many Requests**: limit zgłoszeń przekroczony (10/dzień/użytkownik) - opcjonalnie

### Przepływ danych

1. **Routing**: `src/pages/api/v1/submissions.ts`
2. **Autentykacja**: weryfikacja JWT
3. **Rate limiting**: sprawdź limit zgłoszeń (opcjonalnie, query do `user_submissions` gdzie `user_id` i `created_at >= today`)
4. **Walidacja Zod**: waliduj `CreateSubmissionCommand`
5. **Serwis**: `src/lib/services/submissions.service.ts`
   - `createSubmission(supabase, userId, command)` → `CreateSubmissionResponseDto`
   - Wstaw: `supabase.from('user_submissions').insert({ user_id: userId, submission_data: command.submission_data, status: 'pending' })`
   - Zwróć DTO

### Bezpieczeństwo

- RLS: `user_submissions` ma politykę INSERT tylko dla właściciela
- Rate limiting: 10 zgłoszeń/dzień/użytkownik (implementacja opcjonalna)

### Obsługa błędów

- **400**: ZodError, niepoprawny format `season`
- **401**: brak autentykacji
- **429**: limit przekroczony (opcjonalnie)

### Kroki implementacji

1. Utwórz złożony schemat Zod dla `MissingRosterSubmissionData`
2. Utwórz serwis `submissions.service.ts`
3. Implementuj rate limiting (opcjonalnie)
4. Utwórz endpoint POST
5. Obsługa 201/400/401/429

---

## 10.2 GET /api/v1/me/submissions

### Przegląd

Zwraca listę zgłoszeń aktualnego użytkownika.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/me/submissions`
- **Dostęp**: wymagana autentykacja

### Szczegóły żądania

**Query parameters**:

- `status` (`pending`, `accepted`, `rejected`, optional)
- `page`, `page_size`

### Szczegóły odpowiedzi

**200 OK**: `ListMySubmissionsResponseDto`

**401 Unauthorized**: brak autentykacji

### Przepływ danych

1. **Routing**: `src/pages/api/v1/me/submissions.ts`
2. **Autentykacja**: weryfikacja JWT
3. **Walidacja Zod**: paginacja + `status` enum
4. **Serwis**: `listMySubmissions(supabase, userId, params)`
   - Query: `supabase.from('user_submissions').select('*', { count: 'exact' }).eq('user_id', userId)`
   - Jeśli `status`: `.eq('status', status)`
   - Sortowanie: `.order('created_at', { ascending: false })`
   - Paginacja: `.range(...)`
   - Mapowanie do `MySubmissionSummaryDto` (bez `submission_data`)

### Bezpieczeństwo

- RLS: `user_submissions` ma politykę SELECT tylko dla właściciela lub admina

### Kroki implementacji

1. Dodaj `listMySubmissions` do serwisu
2. Utwórz endpoint z filtrowaniem `status`
3. Paginacja i sortowanie

---

## 10.3 GET /api/v1/admin/submissions

### Przegląd

Zwraca listę wszystkich zgłoszeń (tylko dla adminów).

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/admin/submissions`
- **Dostęp**: wymagana autentykacja + rola admin

### Szczegóły odpowiedzi

**200 OK**: `ListAdminSubmissionsResponseDto` (z pełnym `submission_data`)

**401 Unauthorized**: brak autentykacji

**403 Forbidden**: brak uprawnień admin

### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/submissions.ts`
2. **Autentykacja**: weryfikacja JWT
3. **Autoryzacja**: sprawdź `is_admin()` (via DB function lub JWT claim `raw_user_meta_data->>'role' = 'admin'`)
   - Jeśli nie admin → **403**
4. **Serwis**: `listAdminSubmissions(supabase, params)`
   - Query: `supabase.from('user_submissions').select('*', { count: 'exact' })`
   - Filtrowanie, sortowanie, paginacja jak wyżej
   - Mapowanie do `AdminSubmissionDto` (z pełnym `submission_data`)

### Bezpieczeństwo

- RLS: `user_submissions` ma politykę SELECT dla admina (sprawdź w DB)
- Weryfikacja admin: użyj DB function `is_admin()` lub sprawdź JWT claim

### Kroki implementacji

1. Utwórz helper `isAdmin(supabase, userId)` (wywołaj `is_admin()` DB function lub sprawdź JWT)
2. Dodaj `listAdminSubmissions` do serwisu
3. Utwórz endpoint z weryfikacją admin
4. Obsługa 403

---

## 10.4 PATCH /api/v1/admin/submissions/{submission_id}

### Przegląd

Aktualizuje status zgłoszenia (akceptacja/odrzucenie) - tylko dla adminów.

- **Metoda**: `PATCH`
- **Ścieżka**: `/api/v1/admin/submissions/{submission_id}`
- **Dostęp**: wymagana autentykacja + rola admin

### Szczegóły żądania

**Path parameters**:

- `submission_id` (uuid)

**Request Body**: `ReviewSubmissionCommand`

```json
{
  "status": "accepted",
  "rejection_reason": null
}
```

lub

```json
{
  "status": "rejected",
  "rejection_reason": "Incomplete roster."
}
```

**Walidacja**:

- `status` musi być `'accepted'` lub `'rejected'` → **400**
- Jeśli `status === 'rejected'`, `rejection_reason` powinien być podany (opcjonalnie, ale zalecane)
- Zgłoszenie musi mieć `status === 'pending'` → **400** (nie można zmienić już zrecenzowanego)

### Szczegóły odpowiedzi

**200 OK**: `ReviewSubmissionResponseDto`

**400 Bad Request**: niepoprawny `status`, nieprawidłowa transycja statusu

**403 Forbidden**: brak uprawnień admin

**404 Not Found**: zgłoszenie nie istnieje

**401 Unauthorized**: brak autentykacji

### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/submissions/[submission_id].ts`
2. **Autentykacja**: weryfikacja JWT
3. **Autoryzacja**: sprawdź `isAdmin()` → **403** jeśli nie
4. **Walidacja Zod**:
   - `submission_id`: `z.string().uuid()`
   - `status`: `z.enum(['accepted', 'rejected'])`
   - `rejection_reason`: `z.string().nullable().optional()`
5. **Serwis**: `reviewSubmission(supabase, submissionId, command, adminUserId)`
   - Pobierz zgłoszenie: `supabase.from('user_submissions').select('*').eq('id', submissionId).single()`
   - Jeśli nie istnieje → **404**
   - Jeśli `status !== 'pending'` → **400** (nie można zmienić już zrecenzowanego)
   - Aktualizuj:
     ```typescript
     supabase
       .from("user_submissions")
       .update({
         status: command.status,
         reviewed_at: new Date().toISOString(),
         reviewed_by: adminUserId,
         rejection_reason: command.rejection_reason ?? null,
       })
       .eq("id", submissionId);
     ```
   - Zwróć `ReviewSubmissionResponseDto`
   - **Uwaga**: Jeśli `status === 'accepted'`, można wywołać background job do przetworzenia `submission_data` (poza zakresem tego endpointu)

### Bezpieczeństwo

- RLS: `user_submissions` ma politykę UPDATE tylko dla admina
- Weryfikacja admin: obowiązkowa

### Obsługa błędów

- **400**: niepoprawny `status`, zgłoszenie już zrecenzowane
- **403**: brak uprawnień admin
- **404**: zgłoszenie nie istnieje
- **401**: brak autentykacji

### Kroki implementacji

1. Dodaj `reviewSubmission` do serwisu
2. Implementuj walidację transycji statusu (`pending` → `accepted`/`rejected`)
3. Utwórz endpoint PATCH z weryfikacją admin
4. Obsługa 200/400/403/404/401

---

# 11. AI Logs Endpoints - Przygotowane na kolejny etap projektu

> **Uwaga**: Endpointy AI logs są przygotowane pod przyszłą funkcjonalność automatycznego zbierania danych przez AI, która jest planowana na kolejne etapy projektu. W MVP dane będą wpisywane ręcznie przez administratora.

## 11.1 GET /api/v1/admin/ai/logs

### Przegląd

Zwraca listę logów działań AI (tylko dla adminów).

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/admin/ai/logs`
- **Dostęp**: wymagana autentykacja + rola admin
- **Źródło danych**: tabela `public.ai_logs`

### Szczegóły żądania

**Query parameters**:

- `action_type` (`search`, `update`, `analysis`, `error`, optional)
- `result_status` (`success`, `failure`, `partial`, optional)
- `from` (ISO timestamp, optional)
- `to` (ISO timestamp, optional)
- `page`, `page_size`

### Wykorzystywane typy

- `ListAiLogsResponseDto`, `AiLogDto`
- `AiLogsRow`, `AiActionTypeEnum`, `AiResultStatusEnum`

### Szczegóły odpowiedzi

**200 OK**: `ListAiLogsResponseDto`

**400 Bad Request**: niepoprawny format timestampów

**403 Forbidden**: brak uprawnień admin

**401 Unauthorized**: brak autentykacji

### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/ai/logs.ts`
2. **Autentykacja**: weryfikacja JWT
3. **Autoryzacja**: sprawdź `isAdmin()` → **403** jeśli nie
4. **Walidacja Zod**:
   - `action_type`: `z.enum(['search', 'update', 'analysis', 'error']).optional()`
   - `result_status`: `z.enum(['success', 'failure', 'partial']).optional()`
   - `from`, `to`: `z.string().datetime().optional()`
   - paginacja standardowa
5. **Serwis**: `src/lib/services/ai-logs.service.ts`
   - `listAiLogs(supabase, params)` → `ListAiLogsResponseDto`
   - Query: `supabase.from('ai_logs').select('*', { count: 'exact' })`
   - Filtry:
     - Jeśli `action_type`: `.eq('action_type', actionType)`
     - Jeśli `result_status`: `.eq('result_status', resultStatus)`
     - Jeśli `from`: `.gte('created_at', from)`
     - Jeśli `to`: `.lte('created_at', to)`
   - Sortowanie: `.order('created_at', { ascending: false })`
   - Paginacja: `.range(...)`
   - Mapowanie do `AiLogDto`

### Bezpieczeństwo

- RLS: `ai_logs` ma politykę SELECT tylko dla admina
- Weryfikacja admin: obowiązkowa

### Wydajność

- Indeksy: `idx_ai_logs_created_at`, `idx_ai_logs_action_type`, `idx_ai_logs_result_status`, `idx_ai_logs_gin_data` (GIN dla JSON)

### Kroki implementacji

1. Utwórz serwis `ai-logs.service.ts`
2. Implementuj filtrowanie po `action_type`, `result_status`, zakres dat
3. Utwórz endpoint z weryfikacją admin
4. Obsługa 200/400/403/401

---

## 11.2 GET /api/v1/admin/ai/logs/{log_id}

### Przegląd

Zwraca szczegóły pojedynczego logu AI.

- **Metoda**: `GET`
- **Ścieżka**: `/api/v1/admin/ai/logs/{log_id}`
- **Dostęp**: wymagana autentykacja + rola admin

### Szczegóły odpowiedzi

**200 OK**: `GetAiLogResponseDto` (identyczne z `AiLogDto`)

**403 Forbidden**: brak uprawnień admin

**404 Not Found**: log nie istnieje

### Kroki implementacji

1. Dodaj `getAiLogById` do `ai-logs.service.ts`
2. Utwórz endpoint `src/pages/api/v1/admin/ai/logs/[log_id].ts`
3. Weryfikacja admin + obsługa 404

---

# 12. Admin Data Management Endpoints (CRUD)

Panel administracyjny wymaga pełnego CRUD dla wszystkich encji w systemie. Wszystkie endpointy wymagają uprawnień administratora.

## 12.1 Players CRUD

### 12.1.1 POST /admin/players

#### Przegląd

Tworzy nowego zawodnika z opcjonalnymi powiązaniami sezon-klub.

- **Metoda**: `POST`
- **Ścieżka**: `/admin/players`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Request Body**: `CreatePlayerCommand`

```json
{
  "name": "Jan",
  "surname": "Kowalski",
  "birthday": "1995-05-15",
  "height": 190,
  "weight": 85,
  "attack_reach": 340,
  "block_reach": 320,
  "country_code": "PL",
  "position": "outside_hitter",
  "seasons": [
    {
      "season": "2024/2025",
      "club_id": "uuid",
      "jersey_number": 10,
      "is_player_changed_the_club": false,
      "club_in_season": 1
    }
  ]
}
```

**Walidacja**:

- Wszystkie pola zgodnie z constraints tabeli `player`
- `seasons`: opcjonalne, jeśli podane tworzy wpisy w `players_seasons`
- `season`: format `YYYY/YYYY+1`
- `club_id`: musi istnieć w tabeli `clubs`

#### Wykorzystywane typy

- `CreatePlayerCommand`, `CreatePlayerResponseDto`
- `PlayerSeasonInput`

#### Szczegóły odpowiedzi

**201 Created**: `CreatePlayerResponseDto` z ID nowego zawodnika

**400 Bad Request**: błędy walidacji

```json
{ "error": "validation_error", "message": "Height must be between 0 and 400." }
```

**403 Forbidden**: brak uprawnień admin

**409 Conflict**: duplikat wpisu w `players_seasons`

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/players.ts`
2. **Autentykacja**: weryfikacja JWT
3. **Autoryzacja**: sprawdź `isAdmin()` → 403 jeśli nie
4. **Walidacja Zod**: waliduj `CreatePlayerCommand`
5. **Serwis**: `src/lib/services/admin/players-admin.service.ts`
   - `createPlayer(supabase, command, adminUserId)` → `CreatePlayerResponseDto`
   - Transaction:
     - Insert into `player`
     - Jeśli `seasons` podane: insert into `players_seasons`
   - Zwróć DTO z ID

#### Bezpieczeństwo

- RLS: admin ma pełne uprawnienia (service role lub admin policies)
- Weryfikacja admin: obowiązkowa
- Walidacja: wszystkie pola zgodnie z DB constraints

#### Obsługa błędów

- 400: błędy walidacji
- 403: brak uprawnień
- 409: duplikat w `players_seasons`
- 500: błąd Supabase

#### Kroki implementacji

1. Utwórz serwis `src/lib/services/admin/players-admin.service.ts`
2. Implementuj funkcję `createPlayer` z transaction
3. Obsłuż POST method w endpoint `admin/players.ts`
4. Obsługa błędów

---

### 12.1.2 GET /admin/players

#### Przegląd

Zwraca paginowaną listę zawodników (dla admina, identyczna z public endpoint).

- **Metoda**: `GET`
- **Ścieżka**: `/admin/players`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Query parameters**: Same as public `GET /players`

#### Szczegóły odpowiedzi

**200 OK**: `ListPlayersResponseDto` (same as public endpoint)

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/players.ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Serwis**: reuse `listPlayers` from `players.service.ts`

#### Kroki implementacji

1. Obsłuż GET method w `admin/players.ts`
2. Reuse existing service
3. Weryfikacja admin

---

### 12.1.3 GET /admin/players/{player_id}

#### Przegląd

Zwraca szczegóły zawodnika wraz ze wszystkimi powiązaniami sezon-klub (dla formularza edycji).

- **Metoda**: `GET`
- **Ścieżka**: `/admin/players/{player_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**200 OK**: `AdminPlayerDetailDto` (with seasons array)

```json
{
  "id": "uuid",
  "name": "Jan",
  "surname": "Kowalski",
  "birthday": "1995-05-15",
  "height": 190,
  "weight": 85,
  "attack_reach": 340,
  "block_reach": 320,
  "country_code": "PL",
  "position": "outside_hitter",
  "seasons": [
    {
      "season": "2024/2025",
      "club_id": "uuid",
      "club_name": "ZAKSA",
      "jersey_number": 10,
      "is_player_changed_the_club": false,
      "club_in_season": 1
    }
  ]
}
```

**404 Not Found**: zawodnik nie istnieje

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/players/[player_id].ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Serwis**: `getPlayerDetailWithSeasons(supabase, playerId)`
   - Query: join `player` + `players_seasons` + `clubs`
   - Mapowanie do `AdminPlayerDetailDto`

#### Kroki implementacji

1. Dodaj funkcję do `players-admin.service.ts`
2. Implementuj join z `players_seasons` i `clubs`
3. Obsłuż GET method w endpoint `admin/players/[player_id].ts`
4. Obsługa 404

---

### 12.1.4 PATCH /admin/players/{player_id}

#### Przegląd

Aktualizuje dane zawodnika, w tym powiązania sezon-klub.

- **Metoda**: `PATCH`
- **Ścieżka**: `/admin/players/{player_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Request Body**: `UpdatePlayerCommand`

```json
{
  "name": "Jan",
  "surname": "Kowalski",
  "seasons": [
    {
      "season": "2024/2025",
      "club_id": "uuid-new-club",
      "jersey_number": 11,
      "is_player_changed_the_club": false,
      "club_in_season": 1
    }
  ]
}
```

**Walidacja**: Wszystkie pola opcjonalne (tylko te, które się zmieniają)

#### Szczegóły odpowiedzi

**200 OK**: `AdminPlayerDetailDto` (zaktualizowane dane)

**400 Bad Request**: błędy walidacji

**403 Forbidden**: brak uprawnień

**404 Not Found**: zawodnik nie istnieje

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/players/[player_id].ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Walidacja Zod**: waliduj `UpdatePlayerCommand`
4. **Serwis**: `updatePlayer(supabase, playerId, command, adminUserId)`
   - Transaction:
     - Update `player` (jeśli basic fields podane)
     - Jeśli `seasons` podane: 
       - Delete wszystkie istniejące `players_seasons` dla zawodnika
       - Insert nowe `players_seasons` z command.seasons
   - Zwróć zaktualizowane dane

#### Bezpieczeństwo

- RLS: admin policies
- Transaction: zapewnienie atomicity operacji

#### Obsługa błędów

- 400: błędy walidacji
- 403: brak uprawnień
- 404: zawodnik nie istnieje
- 500: błąd transaction

#### Kroki implementacji

1. Dodaj funkcję `updatePlayer` do serwisu
2. Implementuj transaction (update + delete + insert)
3. Obsłuż PATCH method w endpoint
4. Obsługa błędów

---

### 12.1.5 DELETE /admin/players/{player_id}

#### Przegląd

Usuwa zawodnika (kaskadowo usuwa `players_seasons`).

- **Metoda**: `DELETE`
- **Ścieżka**: `/admin/players/{player_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**204 No Content**: sukces

**403 Forbidden**: brak uprawnień

**404 Not Found**: zawodnik nie istnieje

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/players/[player_id].ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Serwis**: `deletePlayer(supabase, playerId)`
   - Delete from `player` (cascade do `players_seasons`)
   - Zwróć 204

#### Kroki implementacji

1. Dodaj funkcję `deletePlayer` do serwisu
2. Obsłuż DELETE method w endpoint
3. Obsługa 204/404/403

---

## 12.2 Coaches CRUD

### 12.2.1 POST /admin/coaches

#### Przegląd

Tworzy nowego trenera z opcjonalnymi powiązaniami sezon-klub-rola.

- **Metoda**: `POST`
- **Ścieżka**: `/admin/coaches`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Request Body**: `CreateCoachCommand`

```json
{
  "name": "Nikola",
  "surname": "Grbić",
  "country_code": "RS",
  "birthday": "1973-09-06",
  "player_id": null,
  "seasons": [
    {
      "season": "2024/2025",
      "club_id": "uuid",
      "role": 1,
      "club_in_season": 1
    }
  ]
}
```

**Walidacja**:

- Pola zgodnie z constraints tabeli `coach`
- `seasons`: opcjonalne
- `role`: 1-8 (foreign key do `coach_roles`)

#### Szczegóły odpowiedzi

**201 Created**: `CreateCoachResponseDto`

**400 Bad Request**: błędy walidacji

**403 Forbidden**: brak uprawnień

#### Przepływ danych

Analogiczny do `POST /admin/players`, z transaction dla `coach` + `coaches_seasons`.

#### Kroki implementacji

1. Utwórz serwis `coaches-admin.service.ts`
2. Implementuj `createCoach` z transaction
3. Utwórz endpoint POST w `admin/coaches.ts`

---

### 12.2.2 GET /admin/coaches

#### Przegląd

Zwraca paginowaną listę trenerów.

- **Metoda**: `GET`
- **Ścieżka**: `/admin/coaches`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**200 OK**: `ListCoachesResponseDto`

#### Kroki implementacji

1. Reuse `listCoaches` from `coaches.service.ts`
2. Weryfikacja admin

---

### 12.2.3 GET /admin/coaches/{coach_id}

#### Przegląd

Zwraca szczegóły trenera z powiązaniami sezon-klub-rola.

- **Metoda**: `GET`
- **Ścieżka**: `/admin/coaches/{coach_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**200 OK**: `AdminCoachDetailDto` (with seasons array including role details)

```json
{
  "id": "uuid",
  "name": "Nikola",
  "surname": "Grbić",
  "country_code": "RS",
  "birthday": "1973-09-06",
  "player_id": null,
  "seasons": [
    {
      "season": "2024/2025",
      "club_id": "uuid",
      "club_name": "Perugia",
      "role": 1,
      "role_name_pl": "Główny trener",
      "club_in_season": 1
    }
  ]
}
```

#### Kroki implementacji

1. Dodaj `getCoachDetailWithSeasons` do serwisu
2. Implementuj join z `coaches_seasons`, `clubs`, `coach_roles`
3. Utwórz endpoint

---

### 12.2.4 PATCH /admin/coaches/{coach_id}

#### Przegląd

Aktualizuje dane trenera, w tym powiązania sezon-klub-rola.

- **Metoda**: `PATCH`
- **Ścieżka**: `/admin/coaches/{coach_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Request Body**: `UpdateCoachCommand` (wszystkie pola opcjonalne)

#### Szczegóły odpowiedzi

**200 OK**: `AdminCoachDetailDto`

**400 Bad Request**: błędy walidacji

**403 Forbidden**: brak uprawnień

**404 Not Found**: trener nie istnieje

#### Przepływ danych

Analogiczny do `PATCH /admin/players`, z transaction dla `coach` + `coaches_seasons`.

#### Kroki implementacji

1. Dodaj `updateCoach` do serwisu
2. Implementuj transaction (update + delete + insert)
3. Utwórz endpoint PATCH

---

### 12.2.5 DELETE /admin/coaches/{coach_id}

#### Przegląd

Usuwa trenera (kaskadowo usuwa `coaches_seasons`).

- **Metoda**: `DELETE`
- **Ścieżka**: `/admin/coaches/{coach_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**204 No Content**: sukces

**403 Forbidden**: brak uprawnień

**404 Not Found**: trener nie istnieje

#### Kroki implementacji

1. Dodaj `deleteCoach` do serwisu
2. Utwórz endpoint DELETE
3. Obsługa 204/404/403

---

## 12.3 Clubs CRUD

### 12.3.1 POST /admin/clubs

#### Przegląd

Tworzy nowy klub.

- **Metoda**: `POST`
- **Ścieżka**: `/admin/clubs`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Request Body**: `CreateClubCommand`

```json
{
  "name": "ZAKSA Kędzierzyn-Koźle",
  "country_code": "PL",
  "city": "Kędzierzyn-Koźle",
  "logo_url": "https://...",
  "founded_year": 1994
}
```

**Walidacja**:

- `name`: wymagane, max 200 znaków
- `country_code`: wymagane, 2 litery
- `city`: opcjonalne, max 100 znaków
- `logo_url`: opcjonalne, poprawny URL
- `founded_year`: opcjonalne, >= 1800 i <= current year

#### Szczegóły odpowiedzi

**201 Created**: `CreateClubResponseDto`

**400 Bad Request**: błędy walidacji

**403 Forbidden**: brak uprawnień

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/clubs.ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Walidacja Zod**: waliduj `CreateClubCommand`
4. **Serwis**: `src/lib/services/admin/clubs-admin.service.ts`
   - `createClub(supabase, command)` → `CreateClubResponseDto`
   - Insert into `clubs`

#### Kroki implementacji

1. Utwórz serwis `clubs-admin.service.ts`
2. Implementuj `createClub`
3. Utwórz endpoint POST
4. Walidacja URL dla `logo_url`

---

### 12.3.2 GET /admin/clubs

#### Przegląd

Zwraca paginowaną listę klubów.

- **Metoda**: `GET`
- **Ścieżka**: `/admin/clubs`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**200 OK**: `ListClubsResponseDto`

#### Kroki implementacji

1. Reuse `listClubs` from `clubs.service.ts`
2. Weryfikacja admin

---

### 12.3.3 GET /admin/clubs/{club_id}

#### Przegląd

Zwraca szczegóły klubu.

- **Metoda**: `GET`
- **Ścieżka**: `/admin/clubs/{club_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**200 OK**: `GetClubResponseDto`

**404 Not Found**: klub nie istnieje

#### Kroki implementacji

1. Reuse `getClubById` from `clubs.service.ts`
2. Weryfikacja admin

---

### 12.3.4 PATCH /admin/clubs/{club_id}

#### Przegląd

Aktualizuje dane klubu.

- **Metoda**: `PATCH`
- **Ścieżka**: `/admin/clubs/{club_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Request Body**: `UpdateClubCommand` (wszystkie pola opcjonalne)

#### Szczegóły odpowiedzi

**200 OK**: `UpdateClubResponseDto`

**400 Bad Request**: błędy walidacji

**403 Forbidden**: brak uprawnień

**404 Not Found**: klub nie istnieje

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/clubs/[club_id].ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Serwis**: `updateClub(supabase, clubId, command)`
   - Update `clubs` where `id = clubId`

#### Kroki implementacji

1. Dodaj `updateClub` do serwisu
2. Utwórz endpoint PATCH
3. Obsługa błędów

---

### 12.3.5 DELETE /admin/clubs/{club_id}

#### Przegląd

Usuwa klub.

- **Metoda**: `DELETE`
- **Ścieżka**: `/admin/clubs/{club_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**204 No Content**: sukces

**400 Bad Request**: klub ma powiązania (nie można usunąć)

```json
{ "error": "constraint_violation", "message": "Cannot delete club with existing relationships." }
```

**403 Forbidden**: brak uprawnień

**404 Not Found**: klub nie istnieje

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/clubs/[club_id].ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Serwis**: `deleteClub(supabase, clubId)`
   - Sprawdź czy klub ma powiązania (players_seasons, coaches_seasons, seasons_leagues)
   - Jeśli ma → 400
   - Delete from `clubs`

#### Kroki implementacji

1. Dodaj `deleteClub` do serwisu
2. Sprawdź powiązania przed usunięciem
3. Utwórz endpoint DELETE
4. Obsługa 400/404

---

## 12.4 Leagues CRUD

### 12.4.1 POST /admin/leagues

#### Przegląd

Tworzy nową ligę.

- **Metoda**: `POST`
- **Ścieżka**: `/admin/leagues`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Request Body**: `CreateLeagueCommand`

```json
{
  "name": "PlusLiga",
  "country_code": "PL"
}
```

#### Szczegóły odpowiedzi

**201 Created**: `CreateLeagueResponseDto`

**400 Bad Request**: błędy walidacji

**403 Forbidden**: brak uprawnień

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/leagues.ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Serwis**: `src/lib/services/admin/leagues-admin.service.ts`
   - `createLeague(supabase, command)` → `CreateLeagueResponseDto`
   - Insert into `leagues`

#### Kroki implementacji

1. Utwórz serwis `leagues-admin.service.ts`
2. Implementuj `createLeague`
3. Utwórz endpoint POST

---

### 12.4.2 GET /admin/leagues

#### Przegląd

Zwraca listę lig.

- **Metoda**: `GET`
- **Ścieżka**: `/admin/leagues`
- **Dostęp**: wymagana autentykacja + rola admin

#### Kroki implementacji

1. Reuse `listLeagues` from `leagues.service.ts`
2. Weryfikacja admin

---

### 12.4.3 GET /admin/leagues/{league_id}

#### Przegląd

Zwraca szczegóły ligi.

- **Metoda**: `GET`
- **Ścieżka**: `/admin/leagues/{league_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Kroki implementacji

1. Reuse `getLeagueById`
2. Weryfikacja admin

---

### 12.4.4 PATCH /admin/leagues/{league_id}

#### Przegląd

Aktualizuje dane ligi.

- **Metoda**: `PATCH`
- **Ścieżka**: `/admin/leagues/{league_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Request Body**: `UpdateLeagueCommand`

#### Przepływ danych

1. **Serwis**: `updateLeague(supabase, leagueId, command)`
   - Update `leagues` where `id = leagueId`

#### Kroki implementacji

1. Dodaj `updateLeague` do serwisu
2. Utwórz endpoint PATCH

---

### 12.4.5 DELETE /admin/leagues/{league_id}

#### Przegląd

Usuwa ligę.

- **Metoda**: `DELETE`
- **Ścieżka**: `/admin/leagues/{league_id}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**204 No Content**: sukces

**400 Bad Request**: liga ma powiązania

#### Przepływ danych

1. **Serwis**: `deleteLeague(supabase, leagueId)`
   - Sprawdź czy liga ma powiązania (`seasons_leagues`)
   - Jeśli ma → 400
   - Delete from `leagues`

#### Kroki implementacji

1. Dodaj `deleteLeague` do serwisu
2. Sprawdź powiązania
3. Utwórz endpoint DELETE

---

## 12.5 Seasons-Leagues Management

### 12.5.1 POST /admin/seasons-leagues

#### Przegląd

Tworzy powiązanie klub-liga-sezon.

- **Metoda**: `POST`
- **Ścieżka**: `/admin/seasons-leagues`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Request Body**: `CreateSeasonLeagueCommand`

```json
{
  "club_id": "uuid",
  "league_id": "uuid",
  "season": "2024/2025"
}
```

**Walidacja**:

- Klub nie może być w dwóch ligach w tym samym sezonie → 409
- Format sezonu `YYYY/YYYY+1`
- `club_id` i `league_id` muszą istnieć

#### Szczegóły odpowiedzi

**201 Created**: `CreateSeasonLeagueResponseDto`

**400 Bad Request**: błędy walidacji

**403 Forbidden**: brak uprawnień

**409 Conflict**: klub już w innej lidze w tym sezonie

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/seasons-leagues.ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Walidacja Zod**: waliduj command
4. **Serwis**: `src/lib/services/admin/seasons-leagues-admin.service.ts`
   - `createSeasonLeague(supabase, command)`
   - Sprawdź czy klub nie jest już w innej lidze w tym sezonie
   - Insert into `seasons_leagues`

#### Kroki implementacji

1. Utwórz serwis `seasons-leagues-admin.service.ts`
2. Implementuj sprawdzenie konfliktu
3. Utwórz endpoint POST
4. Obsługa 409

---

### 12.5.2 GET /admin/seasons-leagues

#### Przegląd

Zwraca listę powiązań klub-liga-sezon z możliwością filtrowania.

- **Metoda**: `GET`
- **Ścieżka**: `/admin/seasons-leagues`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły żądania

**Query parameters**:

- `club_id` (optional, uuid)
- `league_id` (optional, uuid)
- `season` (optional, YYYY/YYYY+1)
- `page`, `page_size`

#### Szczegóły odpowiedzi

**200 OK**: `ListSeasonsLeaguesResponseDto` (with club and league details)

```json
{
  "data": [
    {
      "club_id": "uuid",
      "club_name": "ZAKSA",
      "league_id": "uuid",
      "league_name": "PlusLiga",
      "season": "2024/2025"
    }
  ],
  "pagination": { "page": 1, "page_size": 20, "total": 50 }
}
```

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/seasons-leagues.ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Serwis**: `listSeasonsLeagues(supabase, params)`
   - Query: `seasons_leagues` + join `clubs`, `leagues`
   - Filtrowanie według parametrów
   - Paginacja

#### Kroki implementacji

1. Dodaj `listSeasonsLeagues` do serwisu
2. Implementuj join z `clubs` i `leagues`
3. Obsłuż GET method w endpoint

---

### 12.5.3 DELETE /admin/seasons-leagues/{club_id}/{league_id}/{season}

#### Przegląd

Usuwa powiązanie klub-liga-sezon.

- **Metoda**: `DELETE`
- **Ścieżka**: `/admin/seasons-leagues/{club_id}/{league_id}/{season}`
- **Dostęp**: wymagana autentykacja + rola admin

#### Szczegóły odpowiedzi

**204 No Content**: sukces

**403 Forbidden**: brak uprawnień

**404 Not Found**: powiązanie nie istnieje

#### Przepływ danych

1. **Routing**: `src/pages/api/v1/admin/seasons-leagues/[club_id]/[league_id]/[season].ts`
2. **Autoryzacja**: sprawdź `isAdmin()`
3. **Serwis**: `deleteSeasonLeague(supabase, clubId, leagueId, season)`
   - Delete from `seasons_leagues` where all three keys match

#### Kroki implementacji

1. Dodaj `deleteSeasonLeague` do serwisu
2. Utwórz endpoint DELETE
3. Obsługa 204/404

---

# Podsumowanie - Wspólne wzorce implementacji

## Struktura plików

```
src/
  pages/
    api/
      v1/
        players.ts                    # GET /players
        players/
          [player_id].ts             # GET /players/{id}
          [player_id]/
            history.ts               # GET /players/{id}/history
        coaches.ts                   # GET /coaches
        coaches/
          [coach_id].ts              # GET /coaches/{id}
          [coach_id]/
            history.ts               # GET /coaches/{id}/history
        coach-roles.ts               # GET /coach-roles
        leagues.ts                   # GET /leagues
        leagues/
          [league_id].ts             # GET /leagues/{id}
          [league_id]/
            clubs.ts                 # GET /leagues/{id}/clubs
        clubs.ts                     # GET /clubs
        clubs/
          [club_id].ts               # GET /clubs/{id}
          [club_id]/
            seasons.ts               # GET /clubs/{id}/seasons
            roster.ts                # GET /clubs/{id}/roster
        seasons.ts                   # GET /seasons
        me.ts                        # GET /me
        me/
          favorite-clubs.ts          # GET /me/favorite-clubs, POST /me/favorite-clubs
          favorite-clubs/
            [club_id].ts             # DELETE /me/favorite-clubs/{id}
          submissions.ts             # GET /me/submissions
        submissions.ts               # POST /submissions
        admin/
          submissions.ts             # GET /admin/submissions
          submissions/
            [submission_id].ts       # PATCH /admin/submissions/{id}
          ai/
            logs.ts                  # GET /admin/ai/logs (prepared for future)
            logs/
              [log_id].ts            # GET /admin/ai/logs/{id} (prepared for future)
          players.ts                 # GET, POST /admin/players
          players/
            [player_id].ts           # GET, PATCH, DELETE /admin/players/{id}
          coaches.ts                 # GET, POST /admin/coaches
          coaches/
            [coach_id].ts            # GET, PATCH, DELETE /admin/coaches/{id}
          clubs.ts                   # GET, POST /admin/clubs
          clubs/
            [club_id].ts             # GET, PATCH, DELETE /admin/clubs/{id}
          leagues.ts                 # GET, POST /admin/leagues
          leagues/
            [league_id].ts           # GET, PATCH, DELETE /admin/leagues/{id}
          seasons-leagues.ts         # GET, POST /admin/seasons-leagues
          seasons-leagues/
            [club_id]/
              [league_id]/
                [season].ts          # DELETE /admin/seasons-leagues/{club_id}/{league_id}/{season}
  lib/
    services/
      players.service.ts
      coaches.service.ts
      coach-roles.service.ts
      leagues.service.ts
      clubs.service.ts
      seasons.service.ts
      users.service.ts
      favorite-clubs.service.ts
      submissions.service.ts
      ai-logs.service.ts
      admin/
        players-admin.service.ts
        coaches-admin.service.ts
        clubs-admin.service.ts
        leagues-admin.service.ts
        seasons-leagues-admin.service.ts
    utils/
      auth.ts                        # Helper do weryfikacji JWT i isAdmin
      validation.ts                  # Wspólne schematy Zod (paginacja, season format, UUID)
      errors.ts                      # Helper do tworzenia error responses
```

## Wspólne helpery

### `src/lib/utils/auth.ts`

```typescript
export async function getAuthenticatedUser(supabase: SupabaseClient<Database>): Promise<{ id: string } | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? { id: user.id } : null;
}

export async function isAdmin(supabase: SupabaseClient<Database>, userId: string): Promise<boolean> {
  const { data } = await supabase.rpc("is_admin");
  return data === true;
}
```

### `src/lib/utils/validation.ts`

```typescript
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export const seasonFormatSchema = z
  .string()
  .regex(/^\d{4}\/\d{4}$/)
  .refine(
    (val) => {
      const [year1, year2] = val.split("/").map(Number);
      return year2 === year1 + 1;
    },
    { message: "Season must be in format YYYY/YYYY+1" }
  );

export const uuidSchema = z.string().uuid();
```

### `src/lib/utils/errors.ts`

```typescript
export function errorResponse(error: string, message: string, status: number): Response {
  return new Response(JSON.stringify({ error, message }), { status, headers: { "content-type": "application/json" } });
}
```

## Wspólne wzorce w endpointach

1. **Wszystkie endpointy**:
   - `export const prerender = false`
   - Używają `locals.supabase` z middleware
   - Zwracają JSON z odpowiednimi kodami statusu

2. **Publiczne endpointy**:
   - Brak weryfikacji auth
   - RLS zapewnia bezpieczeństwo

3. **Authenticated endpointy**:
   - Weryfikacja JWT na początku
   - **401** jeśli brak/niepoprawny token

4. **Admin endpointy**:
   - Weryfikacja JWT + `isAdmin()`
   - **403** jeśli brak uprawnień

5. **Obsługa błędów**:
   - ZodError → **400** z `errorResponse('invalid_query', ...)`
   - Supabase error → **500** z `errorResponse('internal_error', ...)`
   - Not found → **404** z `errorResponse('not_found', ...)`

6. **Paginacja**:
   - Wszystkie listy używają `paginationSchema`
   - `.range((page-1)*page_size, page*page_size-1)`
   - `count: 'exact'` dla total

---

**Koniec dokumentu**
