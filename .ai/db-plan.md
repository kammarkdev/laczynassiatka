# Schemat bazy danych - Volleyball Teams Knowledge Base

## 1. Tabele

### 1.1. Users

Ta tabela będzie obsługiwana przez Supabase Auth.
Tabela podstawowych danych użytkowników (lokalna, uzupełnia `auth.users`; `id` powinno odpowiadać `auth.uid()`).

| Kolumna       | Typ          | Ograniczenia                                                         | Opis                               |
| ------------- | ------------ | -------------------------------------------------------------------- | ---------------------------------- |
| id            | UUID         | PRIMARY KEY, DEFAULT gen_random_uuid()                               | Unikalny identyfikator użytkownika |
| email         | VARCHAR(320) | NOT NULL, UNIQUE, CHECK (email ~\* '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$') | Adres e-mail                       |
| password_hash | TEXT         | NOT NULL                                                             | Zahashowane hasło (bcrypt/argon2)  |
| created_at    | TIMESTAMP    | NOT NULL, DEFAULT NOW()                                              | Data utworzenia                    |
| updated_at    | TIMESTAMP    | NOT NULL, DEFAULT NOW()                                              | Data ostatniej modyfikacji         |

**Indeksy:**

- `idx_users_email_ci` unikalny na `lower(email)` (case-insensitive)

### 1.2. Player

Tabela przechowująca dane zawodników.

| Kolumna      | Typ             | Ograniczenia                                           | Opis                             |
| ------------ | --------------- | ------------------------------------------------------ | -------------------------------- |
| id           | UUID            | PRIMARY KEY, DEFAULT gen_random_uuid()                 | Unikalny identyfikator zawodnika |
| name         | VARCHAR(100)    | NOT NULL                                               | Imię zawodnika                   |
| surname      | VARCHAR(100)    | NOT NULL                                               | Nazwisko zawodnika               |
| birthday     | DATE            | NULL                                                   | Data urodzenia                   |
| height       | INTEGER         | NULL, CHECK (height > 0 AND height <= 400)             | Wzrost w centymetrach            |
| weight       | INTEGER         | NULL, CHECK (weight > 0 AND weight <= 300)             | Waga w kilogramach               |
| attack_reach | INTEGER         | NULL, CHECK (attack_reach > 0 AND attack_reach <= 400) | Zasięg w ataku w centymetrach    |
| block_reach  | INTEGER         | NULL, CHECK (block_reach > 0 AND block_reach <= 400)   | Zasięg w bloku w centymetrach    |
| country_code | VARCHAR(2)      | NOT NULL                                               | Kod kraju ISO 3166-1 alpha-2     |
| position     | player_position | NOT NULL                                               | Pozycja zawodnika (ENUM)         |

**Indeksy:**

- `idx_player_country_code` na `country_code`
- `idx_player_surname` na `surname`

### 1.3. Coach

Tabela przechowująca dane trenerów.

| Kolumna      | Typ          | Ograniczenia                            | Opis                                       |
| ------------ | ------------ | --------------------------------------- | ------------------------------------------ |
| id           | UUID         | PRIMARY KEY, DEFAULT gen_random_uuid()  | Unikalny identyfikator trenera             |
| name         | VARCHAR(100) | NOT NULL                                | Imię trenera                               |
| surname      | VARCHAR(100) | NOT NULL                                | Nazwisko trenera                           |
| country_code | VARCHAR(2)   | NOT NULL                                | Kod kraju ISO 3166-1 alpha-2               |
| birthday     | DATE         | NULL                                    | Data urodzenia                             |
| player_id    | UUID         | NULL, FK → Player.id ON DELETE SET NULL | Opcjonalne powiązanie z karierą zawodniczą |

**Indeksy:**

- `idx_coach_player_id` na `player_id`
- `idx_coach_surname` na `surname`

### 1.4. CoachRoles

Tabela definicji ról trenerskich.

| Kolumna   | Typ         | Ograniczenia                                           | Opis                                                    |
| --------- | ----------- | ------------------------------------------------------ | ------------------------------------------------------- |
| role_code | INTEGER     | PRIMARY KEY, CHECK (role_code >= 1 AND role_code <= 8) | Kod roli (1-8), służy również jako priorytet sortowania |
| name_pl   | VARCHAR(50) | NOT NULL                                               | Nazwa roli po polsku                                    |

**Dane referencyjne:**

- 1: Główny trener
- 2: Asystent trenera
- 3: Trener przygotowania fizycznego
- 4: Trener analityk
- 5: Trener bramkarzy
- 6: Trener młodzieżowy
- 7: Fizjoterapeuta
- 8: Inna rola

### 1.5. Clubs

Tabela przechowująca dane klubów sportowych.

| Kolumna      | Typ          | Ograniczenia                                                                    | Opis                         |
| ------------ | ------------ | ------------------------------------------------------------------------------- | ---------------------------- |
| id           | UUID         | PRIMARY KEY, DEFAULT gen_random_uuid()                                          | Unikalny identyfikator klubu |
| name         | VARCHAR(200) | NOT NULL                                                                        | Nazwa klubu                  |
| country_code | VARCHAR(2)   | NOT NULL                                                                        | Kod kraju ISO 3166-1 alpha-2 |
| city         | VARCHAR(100) | NULL                                                                            | Miasto klubu                 |
| logo_url     | TEXT         | NULL                                                                            | URL do logo klubu            |
| founded_year | INTEGER      | NULL, CHECK (founded_year >= 1800 AND founded_year <= EXTRACT(YEAR FROM NOW())) | Rok założenia klubu          |

**Indeksy:**

- `idx_clubs_country_code` na `country_code`
- `idx_clubs_name` na `name`

### 1.6. Leagues

Tabela przechowująca informacje o ligach.

| Kolumna      | Typ          | Ograniczenia                           | Opis                         |
| ------------ | ------------ | -------------------------------------- | ---------------------------- |
| id           | UUID         | PRIMARY KEY, DEFAULT gen_random_uuid() | Unikalny identyfikator ligi  |
| name         | VARCHAR(200) | NOT NULL                               | Nazwa ligi                   |
| country_code | VARCHAR(2)   | NOT NULL                               | Kod kraju ISO 3166-1 alpha-2 |

**Indeksy:**

- `idx_leagues_country_code` na `country_code`
- `idx_leagues_name` na `name`

### 1.7. PlayersSeasons

Tabela powiązań zawodnik-klub-sezon.

| Kolumna                    | Typ        | Ograniczenia                                             | Opis                                             |
| -------------------------- | ---------- | -------------------------------------------------------- | ------------------------------------------------ |
| player_id                  | UUID       | NOT NULL, FK → Player.id ON DELETE CASCADE               | Identyfikator zawodnika                          |
| club_id                    | UUID       | NOT NULL, FK → Clubs.id ON DELETE CASCADE                | Identyfikator klubu                              |
| season                     | VARCHAR(9) | NOT NULL                                                 | Sezon w formacie "YYYY/YYYY+1" (np. "2024/2025") |
| jersey_number              | SMALLINT   | NULL, CHECK (jersey_number >= 1 AND jersey_number <= 99) | Numer koszulki                                   |
| is_player_changed_the_club | BOOLEAN    | NOT NULL, DEFAULT false                                  | Flaga zmiany klubu w trakcie sezonu              |
| club_in_season             | SMALLINT   | NOT NULL, DEFAULT 1                                      | Numer klubu w sezonie (dla śledzenia zmian)      |

**Ograniczenia:**

- PRIMARY KEY: `(player_id, club_id, season)`
- UNIQUE: `(player_id, club_id, season)`

**Indeksy:**

- `idx_players_seasons_club_season` na `(club_id, season)`
- `idx_players_seasons_player_season` na `(player_id, season DESC)`
- `idx_players_seasons_jersey_number` na `(club_id, season, jersey_number)` dla sortowania składów

### 1.8. CoachesSeasons

Tabela powiązań trener-klub-sezon.

| Kolumna        | Typ        | Ograniczenia                                           | Opis                           |
| -------------- | ---------- | ------------------------------------------------------ | ------------------------------ |
| coach_id       | UUID       | NOT NULL, FK → Coach.id ON DELETE CASCADE              | Identyfikator trenera          |
| club_id        | UUID       | NOT NULL, FK → Clubs.id ON DELETE CASCADE              | Identyfikator klubu            |
| season         | VARCHAR(9) | NOT NULL                                               | Sezon w formacie "YYYY/YYYY+1" |
| role           | INTEGER    | NOT NULL, FK → CoachRoles.role_code ON DELETE RESTRICT | Rola trenera (1-8)             |
| club_in_season | SMALLINT   | NOT NULL, DEFAULT 1                                    | Numer klubu w sezonie          |

**Ograniczenia:**

- PRIMARY KEY: `(coach_id, club_id, season, club_in_season)`
- UNIQUE: `(coach_id, club_id, season, club_in_season)`

**Indeksy:**

- `idx_coaches_seasons_club_season` na `(club_id, season)`
- `idx_coaches_seasons_coach_season` na `(coach_id, season DESC)`

### 1.9. SeasonsLeagues

Tabela powiązań klub-liga-sezon.

| Kolumna   | Typ        | Ograniczenia                                | Opis                           |
| --------- | ---------- | ------------------------------------------- | ------------------------------ |
| club_id   | UUID       | NOT NULL, FK → Clubs.id ON DELETE CASCADE   | Identyfikator klubu            |
| league_id | UUID       | NOT NULL, FK → Leagues.id ON DELETE CASCADE | Identyfikator ligi             |
| season    | VARCHAR(9) | NOT NULL                                    | Sezon w formacie "YYYY/YYYY+1" |

**Ograniczenia:**

- PRIMARY KEY: `(club_id, league_id, season)`
- UNIQUE: `(club_id, season, league_id)` - klub nie może być w dwóch ligach w tym samym sezonie

**Indeksy:**

- `idx_seasons_leagues_season_league` na `(season, league_id)`
- `idx_seasons_leagues_club_season` na `(club_id, season)`

### 1.10. FavoriteClubs

Tabela ulubionych klubów użytkowników.

| Kolumna | Typ  | Ograniczenia                              | Opis                      |
| ------- | ---- | ----------------------------------------- | ------------------------- |
| user_id | UUID | NOT NULL, FK → Users.id ON DELETE CASCADE | Identyfikator użytkownika |
| club_id | UUID | NOT NULL, FK → Clubs.id ON DELETE CASCADE | Identyfikator klubu       |

**Ograniczenia:**

- PRIMARY KEY: `(user_id, club_id)`
- UNIQUE: `(user_id, club_id)`

**Indeksy:**

- `idx_favorite_clubs_user_id` na `user_id`
- `idx_favorite_clubs_club_id` na `club_id`

### 1.11. UserSubmissions

Tabela zgłoszeń składów przez użytkowników.

| Kolumna          | Typ               | Ograniczenia                              | Opis                                                        |
| ---------------- | ----------------- | ----------------------------------------- | ----------------------------------------------------------- |
| id               | UUID              | PRIMARY KEY, DEFAULT gen_random_uuid()    | Unikalny identyfikator zgłoszenia                           |
| user_id          | UUID              | NOT NULL, FK → Users.id ON DELETE CASCADE | Identyfikator użytkownika                                   |
| submission_data  | JSONB             | NOT NULL                                  | Dane zgłoszenia w formacie JSON                             |
| status           | submission_status | NOT NULL, DEFAULT 'pending'               | Status zgłoszenia (ENUM: 'pending', 'accepted', 'rejected') |
| created_at       | TIMESTAMP         | NOT NULL, DEFAULT NOW()                   | Data utworzenia zgłoszenia                                  |
| reviewed_at      | TIMESTAMP         | NULL                                      | Data przeglądu przez administratora                         |
| reviewed_by      | UUID              | NULL, FK → Users.id ON DELETE SET NULL    | Identyfikator administratora, który przeglądał zgłoszenie   |
| rejection_reason | TEXT              | NULL                                      | Opcjonalny powód odrzucenia                                 |

**Indeksy:**

- `idx_user_submissions_user_id` na `user_id`
- `idx_user_submissions_status` na `status`
- `idx_user_submissions_created_at` na `created_at DESC`
- `idx_user_submissions_gin_data` GIN na `submission_data` dla zapytań JSON

### 1.12. AILogs

Tabela logów działań systemu AI.

| Kolumna           | Typ              | Ograniczenia                           | Opis                                                             |
| ----------------- | ---------------- | -------------------------------------- | ---------------------------------------------------------------- |
| id                | UUID             | PRIMARY KEY, DEFAULT gen_random_uuid() | Unikalny identyfikator wpisu logu                                |
| action_type       | ai_action_type   | NOT NULL                               | Typ działania AI (ENUM: 'search', 'update', 'analysis', 'error') |
| source_url        | TEXT             | NULL                                   | URL źródła danych                                                |
| source_type       | VARCHAR(100)     | NULL                                   | Typ źródła (np. 'league_website', 'news_article')                |
| result_status     | ai_result_status | NOT NULL                               | Status wyniku (ENUM: 'success', 'failure', 'partial')            |
| result_data       | JSONB            | NULL                                   | Dane wynikowe w formacie JSON                                    |
| created_at        | TIMESTAMP        | NOT NULL, DEFAULT NOW()                | Data utworzenia wpisu                                            |
| execution_time_ms | INTEGER          | NULL, CHECK (execution_time_ms >= 0)   | Czas wykonania w milisekundach                                   |

**Indeksy:**

- `idx_ai_logs_created_at` na `created_at DESC`
- `idx_ai_logs_action_type` na `action_type`
- `idx_ai_logs_result_status` na `result_status`
- `idx_ai_logs_gin_data` GIN na `result_data` dla zapytań JSON

## 2. Typy ENUM

### 2.1. player_position

Pozycje zawodników w siatkówce.

```sql
CREATE TYPE player_position AS ENUM (
  'setter',                    -- Rozgrywający
  'opposite',                  -- Atakujący
  'middle_blocker',            -- Środkowy
  'outside_hitter',            -- Przyjmujący
  'libero',                    -- Libero
  'opposite_middle',           -- Atakujący/Środkowy
  'outside_libero',            -- Przyjmujący/Libero
  'opposite_outside',          -- Atakujący/Przyjmujący
  'unknown'                    -- Nieznana
);
```

### 2.2. submission_status

Statusy zgłoszeń użytkowników.

```sql
CREATE TYPE submission_status AS ENUM (
  'pending',                   -- Oczekujące
  'accepted',                  -- Zaakceptowane
  'rejected'                   -- Odrzucone
);
```

### 2.3. ai_action_type

Typy działań AI.

```sql
CREATE TYPE ai_action_type AS ENUM (
  'search',                    -- Wyszukiwanie
  'update',                    -- Aktualizacja
  'analysis',                  -- Analiza
  'error'                      -- Błąd
);
```

### 2.4. ai_result_status

Statusy wyników działań AI.

```sql
CREATE TYPE ai_result_status AS ENUM (
  'success',                   -- Sukces
  'failure',                   -- Niepowodzenie
  'partial'                    -- Częściowy sukces
);
```

## 3. Relacje między tabelami

### 3.1. Relacje jeden-do-wielu (1:N)

- **Users → FavoriteClubs**: Jeden użytkownik może mieć wiele ulubionych klubów
- **Users → UserSubmissions**: Jeden użytkownik może zgłosić wiele składów
- **Player → PlayersSeasons**: Jeden zawodnik może grać w wielu klubach/sezonach
- **Club → PlayersSeasons**: Jeden klub ma wielu zawodników w sezonach
- **Club → CoachesSeasons**: Jeden klub ma wielu trenerów w sezonach
- **Coach → CoachesSeasons**: Jeden trener może pracować w wielu klubach/sezonach
- **Coach → Player**: Jeden trener może być powiązany z jednym byłym zawodnikiem (opcjonalnie, N:1)
- **League → SeasonsLeagues**: Jedna liga ma wiele klubów w sezonach
- **Club → SeasonsLeagues**: Jeden klub może być w różnych ligach w różnych sezonach
- **Club → FavoriteClubs**: Jeden klub może być ulubionym dla wielu użytkowników
- **CoachRoles → CoachesSeasons**: Jedna rola może być przypisana do wielu powiązań trener-klub-sezon

### 3.2. Relacje wiele-do-wielu (N:M)

- **Player ↔ Club** (przez PlayersSeasons): Zawodnik może grać w wielu klubach, klub ma wielu zawodników
- **Coach ↔ Club** (przez CoachesSeasons): Trener może pracować w wielu klubach, klub ma wielu trenerów
- **Club ↔ League** (przez SeasonsLeagues): Klub może być w wielu ligach, liga ma wiele klubów
- **User ↔ Club** (przez FavoriteClubs): Użytkownik może polubić wiele klubów, klub może być polubiony przez wielu użytkowników

## 4. Indeksy

### 4.1. Indeksy podstawowe (zdefiniowane w tabelach)

Wszystkie indeksy zostały wymienione w sekcji 1 (Tabele) przy odpowiednich tabelach.

### 4.2. Indeksy złożone dla optymalizacji zapytań

- `idx_players_seasons_club_season` - optymalizacja zapytań o skład klubu w sezonie
- `idx_players_seasons_player_season` - optymalizacja zapytań o historię zawodnika (sortowanie DESC dla najnowszych sezonów)
- `idx_players_seasons_jersey_number` - optymalizacja sortowania składu według numerów koszulek
- `idx_coaches_seasons_club_season` - optymalizacja zapytań o trenerów klubu w sezonie
- `idx_seasons_leagues_season_league` - optymalizacja zapytań o kluby w lidze w sezonie
- `idx_user_submissions_gin_data` - indeks GIN dla zapytań JSON w submission_data
- `idx_ai_logs_gin_data` - indeks GIN dla zapytań JSON w result_data

## 5. Row Level Security (RLS)

### 5.1. Tabele publiczne (dostęp dla wszystkich)

Następujące tabele mają włączone RLS z polityką SELECT dla wszystkich użytkowników (anonimowych i zalogowanych):

- **Player**: `SELECT` dla wszystkich
- **Coach**: `SELECT` dla wszystkich
- **Clubs**: `SELECT` dla wszystkich
- **Leagues**: `SELECT` dla wszystkich
- **PlayersSeasons**: `SELECT` dla wszystkich
- **CoachesSeasons**: `SELECT` dla wszystkich
- **SeasonsLeagues**: `SELECT` dla wszystkich
- **CoachRoles**: `SELECT` dla wszystkich

**Polityka RLS:**

```sql
CREATE POLICY "Public read access" ON <table_name>
  FOR SELECT
  USING (true);
```

### 5.2. FavoriteClubs (dostęp tylko dla właściciela)

**Polityka RLS:**

```sql
-- SELECT: tylko właściciel rekordu
CREATE POLICY "Users can view own favorites" ON favorite_clubs
  FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT: tylko dla zalogowanych użytkowników, własne rekordy
CREATE POLICY "Users can add own favorites" ON favorite_clubs
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- DELETE: tylko właściciel rekordu
CREATE POLICY "Users can delete own favorites" ON favorite_clubs
  FOR DELETE
  USING (auth.uid() = user_id);
```

### 5.3. UserSubmissions (dostęp dla właściciela i administratorów)

**Polityka RLS:**

```sql
-- SELECT: właściciel lub administrator
CREATE POLICY "Users can view own submissions" ON user_submissions
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

-- INSERT: tylko dla zalogowanych użytkowników, własne zgłoszenia
CREATE POLICY "Users can create own submissions" ON user_submissions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE: tylko administratorzy
CREATE POLICY "Admins can update submissions" ON user_submissions
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );
```

### 5.4. AILogs (dostęp tylko dla administratorów)

**Polityka RLS:**

```sql
-- SELECT: tylko administratorzy
CREATE POLICY "Admins can view AI logs" ON ai_logs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

-- INSERT: tylko administratorzy (lub service role)
CREATE POLICY "Admins can create AI logs" ON ai_logs
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );
```

### 5.6. Users (dostęp do własnych danych)

**Polityka RLS:**

```sql
-- SELECT/UPDATE: tylko właściciel lub administrator
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT
  USING (
    auth.uid() = id
    OR EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE
  USING (auth.uid() = id);
```

### 5.5. Funkcja pomocnicza do sprawdzania roli administratora

```sql
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = auth.uid()
    AND raw_user_meta_data->>'role' = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## 6. Funkcje i wyzwalacze

### 6.1. Automatyczne usuwanie starych zgłoszeń

Funkcja do automatycznego usuwania zgłoszeń po 30 dniach od decyzji administratora:

```sql
CREATE OR REPLACE FUNCTION cleanup_old_submissions()
RETURNS void AS $$
BEGIN
  DELETE FROM user_submissions
  WHERE status != 'pending'
    AND reviewed_at IS NOT NULL
    AND reviewed_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Wywołanie przez cron job lub scheduled function
-- W Supabase można użyć pg_cron extension:
-- SELECT cron.schedule('cleanup-submissions', '0 2 * * *', 'SELECT cleanup_old_submissions()');
```

### 6.2. Walidacja formatu sezonu

Funkcja pomocnicza do walidacji formatu sezonu:

```sql
CREATE OR REPLACE FUNCTION validate_season_format(season_text VARCHAR(9))
RETURNS BOOLEAN AS $$
BEGIN
  RETURN season_text ~ '^\d{4}/\d{4}$'
    AND CAST(SUBSTRING(season_text FROM 1 FOR 4) AS INTEGER) + 1 =
        CAST(SUBSTRING(season_text FROM 6 FOR 4) AS INTEGER);
END;
$$ LANGUAGE plpgsql IMMUTABLE;
```

## 7. Uwagi i decyzje projektowe

### 7.1. Format sezonu

Sezon przechowywany jako VARCHAR(9) w formacie "YYYY/YYYY+1" (np. "2024/2025"). Alternatywnie można użyć INTEGER reprezentującego pierwszy rok sezonu (np. 2024) z konwersją na string na froncie, jeśli testy wydajnościowe wykażą lepszą wydajność.

### 7.2. Pozycje zawodników

Pozycje zawodników zaimplementowane jako ENUM w PostgreSQL dla lepszej wydajności i integralności danych. W przyszłości, jeśli będzie potrzeba większej elastyczności, można przejść na tabelę Positions.

### 7.3. Kody krajów

Kody krajów przechowywane bezpośrednio w tabelach jako VARCHAR(2) zgodnie z ISO 3166-1 alpha-2. Brak osobnej tabeli Countries na MVP dla uproszczenia architektury.

### 7.4. Identyfikacja administratorów

Rola administratora identyfikowana przez custom claim w JWT (`raw_user_meta_data->>'role' = 'admin'`). Alternatywnie można użyć osobnej tabeli `admin_users` jeśli będzie potrzeba bardziej zaawansowanego zarządzania uprawnieniami.

### 7.5. Automatyczne usuwanie zgłoszeń

Mechanizm automatycznego usuwania zgłoszeń po 30 dniach wymaga implementacji cron joba lub scheduled function w PostgreSQL (np. przez pg_cron extension w Supabase).

### 7.6. Indeksy GIN dla JSONB

Indeksy GIN dodane dla pól JSONB (`submission_data`, `result_data`) umożliwiają wydajne zapytania JSON. Warto monitorować ich wykorzystanie i rozmiar.

### 7.7. ClubInSeason

Pole `club_in_season` w tabelach `PlayersSeasons` i `CoachesSeasons` pozwala na śledzenie zmian klubów w trakcie sezonu. Domyślnie ustawione na 1, zwiększane przy każdej zmianie klubu w tym samym sezonie.

### 7.8. Brak pól timestamp w tabelach podstawowych

Zgodnie z decyzjami z sesji planowania, tabele podstawowe (Player, Coach, Club, League) nie zawierają pól `created_at`/`updated_at` na MVP. Można je dodać w przyszłości jeśli będzie potrzeba audytu zmian.

### 7.9. ON DELETE policies

- `Coach.player_id`: `ON DELETE SET NULL` - jeśli zawodnik zostanie usunięty, powiązanie trenera pozostaje, ale `player_id` jest ustawiane na NULL
- Wszystkie inne FK: `ON DELETE CASCADE` lub `ON DELETE RESTRICT` w zależności od logiki biznesowej (zapobieganie usuwaniu rekordów z aktywnymi powiązaniami)

### 7.10. Unikalność w SeasonsLeagues

Unikalność na `(club_id, season, league_id)` zapewnia, że klub nie może być w dwóch ligach w tym samym sezonie na MVP. W przyszłości można dodać obsługę wielu lig w sezonie (np. liga krajowa + puchar).

### 7.11. Users i bezpieczeństwo haseł

- `users.id` powinno odpowiadać `auth.uid()` dla spójności z RLS i JWT.
- Hasła przechowywane wyłącznie w postaci hashy (argon2/bcrypt), sól przechowywana w ramach hash-a.
- Email posiada unikalny indeks case-insensitive; regex zapewnia podstawową walidację formatu.

## 8. Migracja i wersjonowanie

Schemat bazy danych powinien być wersjonowany przez migracje Supabase w katalogu `supabase/migrations/`. Każda migracja powinna:

1. Tworzyć typy ENUM przed ich użyciem
2. Tworzyć tabele w odpowiedniej kolejności (najpierw tabele bez FK, potem z FK)
3. Dodawać indeksy po utworzeniu tabel
4. Włączać RLS i tworzyć polityki bezpieczeństwa
5. Dodawać funkcje pomocnicze i wyzwalacze

## 9. Normalizacja

Schemat bazy danych jest znormalizowany do 3NF (Third Normal Form):

- Każda tabela reprezentuje jedną encję
- Brak redundancji danych (z wyjątkiem celowej denormalizacji dla wydajności, np. `country_code` w wielu tabelach)
- Zależności funkcjonalne są prawidłowo obsłużone przez klucze obce
- Tabele łączące (PlayersSeasons, CoachesSeasons, SeasonsLeagues) rozwiązują relacje wiele-do-wielu

## 10. Skalowalność

Schemat jest zaprojektowany z myślą o skalowalności:

- Indeksy na kluczowych kolumnach dla optymalizacji zapytań
- JSONB dla elastycznych danych z możliwością indeksowania GIN
- ENUM dla statusów zamiast VARCHAR dla lepszej wydajności
- SMALLINT dla pól o ograniczonym zakresie (jersey_number, club_in_season, role_code)
- Brak partycjonowania na MVP (priorytet na prostotę, można dodać w przyszłości)
