<conversation_summary>
<decisions>
Tabela PlayersSeasons zawiera: player_id, club_id, jersey_number (SMALLINT, CHECK 1-99, nullable), IsPlayerChangedTheClub (BOOLEAN, default false), ClubInSeason (SMALLINT, default 1). Unikalność na (player_id, club_id, season).
Sezon przechowywany jako string "YYYY/YYYY+1" w tabelach PlayersSeasons, CoachesSeasons, SeasonsLeagues. Alternatywnie jako INTEGER (np. 2024) z konwersją na string na froncie, jeśli to wydajniejsze.
Kody krajów (ISO) przechowywane bezpośrednio w tabelach Player, Coach, Clubs, Leagues jako VARCHAR(2) lub VARCHAR(3), bez osobnej tabeli Countries.
Tabela Leagues zawiera tylko: id, name, country_code.
Tabela Clubs zawiera minimum: id, name, country_code. Opcjonalnie: city, logo_url, founded_year.
Tabela CoachesSeasons obsługuje wielu trenerów z rolami. Zawiera: coach_id, club_id, season, ClubInSeason (SMALLINT, default 1), Role (INTEGER 1-8, FK do CoachRoles).
Tabela Coach zawiera: id, name, surname, country_code, birthday, player_id (nullable FK do Player, ON DELETE SET NULL).
Tabela CoachRoles: role_code (INTEGER PRIMARY KEY 1-8), name_pl (VARCHAR). Role_code służy jako id i priorytet sortowania.
Pozycje zawodników: rozgrywający, atakujący, środkowy, przyjmujący, libero, atakujący/środkowy, przyjmujący/libero, atakujący/przyjmujący, nieznana. Przechowywane jako ENUM w PostgreSQL lub w tabeli Positions.
Typy danych numerycznych: wzrost, zasięg w ataku, zasięg w bloku jako INTEGER (zakres do ~400cm), waga jako INTEGER. Wszystkie pola nullable.
Tabela UserSubmissions: id (UUID), user_id (FK do auth.users), submission_data (JSONB), status (ENUM: 'pending', 'accepted', 'rejected', default 'pending'), created_at (TIMESTAMP, default NOW()). Automatyczne usuwanie po 30 dniach od decyzji (status != 'pending' AND created_at < NOW() - INTERVAL '30 days').
Tabela FavoriteClubs: user_id (FK do auth.users), club_id (FK do Clubs), unikalność na (user_id, club_id). Bez created_at na MVP.
Tabela AILogs: id (UUID), action_type (ENUM: 'search', 'update', 'analysis', 'error'), source_url (TEXT), source_type (VARCHAR), result_status (ENUM: 'success', 'failure', 'partial'), result_data (JSONB), created_at (TIMESTAMP), execution_time_ms (INTEGER).
RLS: dane zawodnicze (Players, Clubs, Leagues, Seasons, PlayersSeasons, CoachesSeasons, SeasonsLeagues) dostępne dla wszystkich (SELECT). UserSubmissions dostępne tylko dla administratorów. FavoriteClubs dostępne tylko dla właściciela rekordu.
ClubInSeason bez CHECK constraint, tylko SMALLINT.
Unikalność w SeasonsLeagues na (club_id, season, league_id) - klub nie może być w dwóch ligach w tym samym sezonie na MVP.
Brak pól created_at/updated_at w tabelach podstawowych na MVP (Player, Coach, Club, League).
Użycie Supabase auth.users bez dodatkowej tabeli profiles na MVP.
</decisions>
<matched_recommendations>
Użycie JSONB dla submission_data w UserSubmissions i result_data w AILogs - elastyczność i możliwość zapytań.
ENUM w PostgreSQL dla statusów (UserSubmissions.status, AILogs.action_type, AILogs.result_status) - wydajność i integralność danych.
Indeksy na kluczowych kolumnach: PlayersSeasons (club_id, season), PlayersSeasons (player_id, season DESC), CoachesSeasons (club_id, season), SeasonsLeagues (season, league_id), FavoriteClubs (user_id), UserSubmissions (user_id, status), AILogs (created_at DESC, action_type).
FK constraints z odpowiednimi ON DELETE: Coach.player_id (ON DELETE SET NULL), wszystkie inne FK z ON DELETE RESTRICT lub CASCADE w zależności od logiki biznesowej.
Unikalne constraints dla zapewnienia integralności danych: PlayersSeasons (player_id, club_id, season), CoachesSeasons (coach_id, club_id, season, club_in_season lub bez club_in_season jeśli nie obsługujemy powrotów), SeasonsLeagues (club_id, season, league_id), FavoriteClubs (user_id, club_id).
CHECK constraints dla walidacji: jersey_number (1-99), ClubInSeason można pominąć zgodnie z decyzją użytkownika.
Nullable fields dla opcjonalnych danych: wszystkie pola numeryczne w Player (wzrost, waga, zasięgi), jersey_number, Coach.player_id.
</matched_recommendations>
<database_planning_summary>
Główne wymagania dotyczące schematu bazy danych
Schemat bazy danych dla MVP Volleyball Teams Knowledge Base składa się z następujących głównych encji:
Player: zawodnicy z danymi osobowymi i fizycznymi (wszystkie pola numeryczne nullable)
Coach: trenerzy z opcjonalnym powiązaniem do kariery zawodniczej
Club: kluby sportowe z minimum nazwą i krajem
League: ligi z nazwą i krajem
PlayersSeasons: powiązania zawodnik-klub-sezon z numerem koszulki i flagą zmiany klubu
CoachesSeasons: powiązania trener-klub-sezon z rolą i numerem klubu w sezonie
SeasonsLeagues: powiązania klub-liga-sezon
CoachRoles: definicje ról trenerskich (1-8)
FavoriteClubs: ulubione kluby użytkowników
UserSubmissions: zgłoszenia składów przez użytkowników w formacie JSON
AILogs: logi działań systemu AI
Kluczowe encje i ich relacje
Relacje główne:
Player 1:N PlayersSeasons (zawodnik może grać w wielu klubach/sezonach)
Club 1:N PlayersSeasons (klub ma wielu zawodników w sezonach)
Club 1:N CoachesSeasons (klub ma wielu trenerów w sezonach)
Coach 1:N CoachesSeasons (trener może pracować w wielu klubach/sezonach)
Coach N:1 Player (opcjonalne, trener może być byłym zawodnikiem)
League 1:N SeasonsLeagues (liga ma wiele klubów w sezonach)
Club 1:N SeasonsLeagues (klub może być w różnych ligach w różnych sezonach)
Season (string) - używany w PlayersSeasons, CoachesSeasons, SeasonsLeagues
CoachRoles 1:N CoachesSeasons (rola przypisana do powiązania trener-klub-sezon)
User (auth.users) 1:N FavoriteClubs (użytkownik ma wiele ulubionych klubów)
User (auth.users) 1:N UserSubmissions (użytkownik może zgłosić wiele składów)
Kluczowe pola:
Sezon jako string "YYYY/YYYY+1" lub INTEGER z konwersją na froncie
ClubInSeason jako SMALLINT (domyślnie 1) dla śledzenia zmian klubów w sezonie
jersey_number jako SMALLINT z CHECK (1-99), nullable
Pozycje zawodników jako ENUM lub tabela Positions z 9 wartościami (w tym kombinacje i "nieznana")
Kody krajów jako VARCHAR(2) bezpośrednio w tabelach
Ważne kwestie dotyczące bezpieczeństwa i skalowalności
Bezpieczeństwo (RLS):
Tabele publiczne (Players, Clubs, Leagues, PlayersSeasons, CoachesSeasons, SeasonsLeagues): SELECT dla wszystkich użytkowników (anonimowych i zalogowanych)
FavoriteClubs: SELECT/INSERT/UPDATE/DELETE tylko dla właściciela rekordu (user_id = auth.uid())
UserSubmissions: SELECT/INSERT dla właściciela, pełny dostęp dla administratorów
AILogs: dostęp tylko dla administratorów
Rola administratora: przez custom claim w JWT lub osobna tabela admin_users
Skalowalność:
Indeksy na kluczowych kolumnach dla optymalizacji zapytań (szczególnie dla składów klubów i historii zawodników)
JSONB dla elastycznych danych (submission_data, result_data) z możliwością indeksowania GIN
ENUM dla statusów zamiast VARCHAR dla lepszej wydajności
SMALLINT dla pól o ograniczonym zakresie (jersey_number, ClubInSeason, role_code)
Brak partycjonowania na MVP (priorytet na prostotę)
Integralność danych:
Unikalne constraints zapobiegające duplikatom
CHECK constraints dla walidacji zakresów (jersey_number 1-99)
FK constraints z odpowiednimi ON DELETE policies
ENUM dla ograniczenia wartości statusów i typów działań
</database_planning_summary>
<unresolved_issues>
Format sezonu: Ostateczna decyzja czy sezon jako string "YYYY/YYYY+1" czy INTEGER z konwersją na froncie wymaga testów wydajnościowych. String jest prostszy w zapytaniach, INTEGER może być wydajniejszy dla sortowania i porównań.
Pozycje zawodników: Decyzja czy użyć ENUM w PostgreSQL czy tabeli Positions wymaga porównania wydajności. ENUM jest prostszy, tabela bardziej elastyczna dla przyszłych rozszerzeń.
Automatyczne usuwanie UserSubmissions: Mechanizm automatycznego usuwania po 30 dniach wymaga implementacji (cron job, scheduled function w PostgreSQL, lub job w aplikacji).
Identyfikacja administratorów: Konkretna implementacja roli administratora (custom claim w JWT vs osobna tabela) wymaga decyzji technicznej w kontekście Supabase.
Indeksy GIN dla JSONB: Czy dodać indeksy GIN dla pól JSONB (submission_data, result_data) dla szybszych zapytań JSON - wymaga analizy przypadków użycia.
Obsługa wielu lig w sezonie: Na MVP nie obsługiwane, ale warto zaplanować miejsce w schemacie na przyszłość (np. dodatkowe pole competition_type w SeasonsLeagues).
</unresolved_issues>
</conversation_summary>
