# Architektura UI dla Volleyball Teams Knowledge Base

## 1. Przegląd struktury UI

Aplikacja Volleyball Teams Knowledge Base to aplikacja webowa oparta na Astro 5 z React 19 dla komponentów interaktywnych. Interfejs użytkownika wykorzystuje Shadcn/ui jako bibliotekę komponentów i Tailwind 4 do stylowania. Architektura UI jest zaprojektowana wokół hierarchicznej struktury nawigacji: Strona główna → Liga → Klub → Zawodnik, z breadcrumbs navigation na każdym poziomie.

Główne przepływy użytkownika obejmują:
- **Przepływ publiczny**: przeglądanie lig, klubów, składów i profilów zawodników bez konieczności logowania
- **Przepływ zalogowanego użytkownika**: dodatkowe funkcje personalizacji (ulubione kluby, zgłaszanie składów, śledzenie własnych zgłoszeń)
- **Przepływ administratora**: zarządzanie zgłoszeniami użytkowników, monitoring logów AI, opcjonalna ręczna edycja danych

Aplikacja wykorzystuje React Query (TanStack Query) do zarządzania stanem danych z API, React Context API do zarządzania autentykacją przez Supabase Auth, oraz optymistyczne aktualizacje dla interakcji użytkownika (np. polubienia klubów).

## 2. Lista widoków

### 2.1 Strona główna (`/`)

**Główny cel**: Wyświetlenie dostępnych lig w aktualnym sezonie, pogrupowanych według krajów, umożliwiając użytkownikowi wybór ligi do przeglądania.

**Kluczowe informacje do wyświetlenia**:
- Lista lig pogrupowana według krajów (flagi krajów jako ikony)
- Nazwa ligi
- Informacja o aktualnym sezonie
- Liczba klubów w każdej lidze (opcjonalnie)

**Kluczowe komponenty widoku**:
- `LeaguesGrid` - siatka lig z flagami krajów
- `CountrySection` - sekcja dla każdego kraju z listą lig
- `LeagueCard` - karta ligi z flagą kraju i nazwą
- `EmptyState` - komunikat gdy brak lig w aktualnym sezonie
- `Header` - główna nawigacja
- `Footer` - stopka aplikacji

**UX, dostępność i względy bezpieczeństwa**:
- Responsywność: siatka dostosowuje się do rozmiaru ekranu (grid na desktop, lista na mobile)
- Loading state: Skeleton components podczas ładowania danych
- Empty state: przyjazny komunikat gdy brak danych
- Dostępność: semantyczne HTML, aria-labels dla kart lig, keyboard navigation
- SEO: meta tags dla głównej strony (pomijane w MVP zgodnie z notatkami)
- API: `GET /api/v1/leagues?season={current}` - aktualny sezon określany jako najnowszy sezon z bazy danych

**Mapowanie do historyjek użytkownika**: US-001

---

### 2.2 Lista klubów w lidze (`/leagues/[league_id]`)

**Główny cel**: Wyświetlenie alfabetycznie posortowanej listy klubów w wybranej lidze dla aktualnego sezonu, umożliwiając użytkownikowi wybór klubu do przeglądania składu.

**Kluczowe informacje do wyświetlenia**:
- Nazwa ligi
- Informacja o sezonie
- Lista klubów alfabetycznie posortowana (nazwa, miasto, kraj)
- Breadcrumbs: Strona główna → [Nazwa ligi]

**Kluczowe komponenty widoku**:
- `ClubsList` - lista klubów z sortowaniem alfabetycznym
- `ClubCard` - karta klubu z nazwą, miastem i flagą kraju
- `Breadcrumbs` - nawigacja breadcrumbs
- `EmptyState` - komunikat gdy brak klubów w lidze dla sezonu
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Responsywność: lista kart na mobile, tabela/lista na desktop
- Loading state: Skeleton components
- Sortowanie: domyślnie alfabetyczne według nazwy klubu
- Dostępność: semantyczne listy, aria-labels, keyboard navigation
- API: `GET /api/v1/leagues/{league_id}/clubs?season={current}`

**Mapowanie do historyjek użytkownika**: US-002

---

### 2.3 Widok składu klubu (`/clubs/[club_id]`)

**Główny cel**: Wyświetlenie pełnego składu klubu (zawodnicy + staff) dla wybranego sezonu w formie tabeli z możliwością sortowania i przełączania między sezonami.

**Kluczowe informacje do wyświetlenia**:
- Nazwa klubu, liga, sezon
- Dropdown do wyboru sezonu
- Tabela zawodników: numer koszulki, imię i nazwisko, data urodzenia, wzrost, waga, zasięg w ataku, zasięg w bloku, kraj (flaga), pozycja
- Sekcja staff/trenerów: imię i nazwisko, rola, kraj (flaga)
- Ikona serca (dla zalogowanych użytkowników) do polubienia klubu
- Wskaźniki transferów: wyszarzenie zawodników z `is_player_changed_the_club: true`
- Breadcrumbs: Strona główna → [Liga] → [Klub]

**Kluczowe komponenty widoku**:
- `SeasonSelector` - dropdown React component z dynamicznym ładowaniem sezonów
- `RosterTable` - tabela składu z sortowaniem (Shadcn/ui Table)
- `RosterTableMobile` - card view na mobile zamiast tabeli
- `StaffSection` - sekcja staff/trenerów z kartami
- `FavoriteButton` - przycisk polubienia klubu (ikona serca)
- `Breadcrumbs`
- `EmptyState` - komunikat gdy brak składu dla sezonu
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Responsywność: tabela na desktop, card view na mobile (każdy zawodnik jako karta)
- Sortowanie: domyślnie według numerów koszulek, możliwość sortowania po innych kolumnach (kliknięcie w nagłówek)
- Loading state: Skeleton components dla tabeli i dropdown
- Empty state: komunikat gdy klub nie ma składu dla danego sezonu (404 z API)
- Optymistyczne aktualizacje: dla polubień klubów
- Dostępność: semantyczne `<table>`, `<thead>`, `<tbody>` z odpowiednimi scope, aria-labels dla przycisków sortowania
- Wskaźniki transferów: wyszarzenie zamiast ikon/badge'ów (zgodnie z notatkami)
- API: `GET /api/v1/clubs/{club_id}/seasons` (dla dropdown), `GET /api/v1/clubs/{club_id}/roster?season={selected}` (dla składu)

**Mapowanie do historyjek użytkownika**: US-003, US-004, US-008

---

### 2.4 Profil zawodnika (`/players/[player_id]`)

**Główny cel**: Wyświetlenie szczegółowych informacji o zawodniku oraz chronologicznej historii jego klubów z oznaczeniami transferów.

**Kluczowe informacje do wyświetlenia**:
- Podstawowe dane zawodnika: imię, nazwisko, data urodzenia, wzrost, waga, zasięg w ataku, zasięg w bloku, kraj (flaga), pozycja
- Historia klubów: chronologiczna lista (najnowsze na górze) z informacjami o klubie, sezonie, numerze koszulki, lidze, fladze zmiany klubu w trakcie sezonu
- Link powrotny do składu klubu (z ostatniego sezonu)
- Breadcrumbs: Strona główna → [Liga] → [Klub] → [Zawodnik]

**Kluczowe komponenty widoku**:
- `PlayerProfile` - sekcja z podstawowymi danymi zawodnika
- `PlayerHistoryTimeline` - timeline component z chronologicznym wyświetlaniem historii klubów
- `HistoryEntry` - pojedyncza pozycja w historii z oznaczeniami transferów
- `Breadcrumbs`
- `EmptyState` - komunikat gdy brak danych zawodnika
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Responsywność: timeline z liniami na desktop, lista pionowa na mobile
- Loading state: Skeleton components
- Formatowanie dat: format polski (DD.MM.YYYY) z wyświetlaniem wieku
- Oznaczenia transferów: wizualne wyróżnienie (np. ikona lub badge) dla `is_player_changed_the_club: true`
- Dostępność: semantyczne listy, aria-labels, keyboard navigation
- API: `GET /api/v1/players/{player_id}`, `GET /api/v1/players/{player_id}/history`

**Mapowanie do historyjek użytkownika**: US-005

---

### 2.5 Strona logowania (`/login`)

**Główny cel**: Umożliwienie zalogowania się użytkownika do systemu w celu uzyskania dostępu do funkcji personalizacji.

**Kluczowe informacje do wyświetlenia**:
- Formularz logowania z polami: email, hasło
- Opcja "Zapamiętaj mnie"
- Link do strony rejestracji
- Link do resetowania hasła (opcjonalnie)

**Kluczowe komponenty widoku**:
- `LoginForm` - formularz logowania (React component z Zod validation)
- `AuthLayout` - layout dla stron autentykacji
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Walidacja: real-time validation przez Zod, mapowanie błędów Supabase na polskie komunikaty
- Obsługa błędów: wyświetlanie błędów walidacji i błędów autentykacji
- Przekierowanie: po udanym logowaniu przekierowanie na stronę główną lub poprzednią stronę
- Dostępność: semantyczne formularze, aria-labels, walidacja dostępnościowa
- Autentykacja: Supabase Auth bezpośrednio przez Supabase JS SDK (nie przez REST API)

**Mapowanie do historyjek użytkownika**: US-007

---

### 2.6 Strona rejestracji (`/signup`)

**Główny cel**: Umożliwienie nowym użytkownikom założenia konta w systemie.

**Kluczowe informacje do wyświetlenia**:
- Formularz rejestracji z polami: email, hasło, potwierdzenie hasła
- Informacja o wymaganiach dotyczących hasła
- Link do strony logowania

**Kluczowe komponenty widoku**:
- `SignupForm` - formularz rejestracji (React component z Zod validation)
- `AuthLayout`
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Walidacja: real-time validation, sprawdzanie siły hasła, potwierdzenie hasła
- Komunikaty: komunikat o sukcesie rejestracji, przekierowanie do logowania
- Obsługa błędów: wyświetlanie błędów walidacji i błędów Supabase
- Dostępność: semantyczne formularze, aria-labels
- Autentykacja: Supabase Auth

**Mapowanie do historyjek użytkownika**: US-006

---

### 2.7 Lista ulubionych klubów (`/favorites`)

**Główny cel**: Wyświetlenie listy ulubionych klubów zalogowanego użytkownika, umożliwiając szybki dostęp do ich składów.

**Kluczowe informacje do wyświetlenia**:
- Lista ulubionych klubów z nazwą, miastem, flagą kraju
- Link do aktualnego składu każdego klubu
- Możliwość usunięcia klubu z ulubionych bezpośrednio z listy
- Breadcrumbs: Strona główna → Ulubione

**Kluczowe komponenty widoku**:
- `FavoriteClubsList` - lista ulubionych klubów
- `FavoriteClubCard` - karta klubu z przyciskiem usunięcia
- `EmptyState` - komunikat gdy brak ulubionych klubów
- `Breadcrumbs`
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Responsywność: siatka kart na desktop, lista na mobile
- Optymistyczne aktualizacje: natychmiastowe usunięcie z listy po kliknięciu
- Loading state: Skeleton components
- Dostępność: semantyczne listy, aria-labels dla przycisków
- Autoryzacja: dostęp tylko dla zalogowanych użytkowników, przekierowanie na login przy braku autentykacji
- API: `GET /api/v1/me/favorite-clubs`, `DELETE /api/v1/me/favorite-clubs/{club_id}`

**Mapowanie do historyjek użytkownika**: US-009

---

### 2.8 Formularz zgłaszania składu (`/submit-roster`)

**Główny cel**: Umożliwienie zalogowanym użytkownikom zgłaszania brakujących składów w formacie JSON.

**Kluczowe informacje do wyświetlenia**:
- Textarea do wprowadzenia danych w formacie JSON
- Przycisk formatowania JSON
- Informacja o formacie oczekiwanego JSON
- Link do przykładu (opcjonalnie)
- Informacja o limicie zgłoszeń (10/dzień/użytkownik)

**Kluczowe komponenty widoku**:
- `SubmissionForm` - formularz zgłaszania składu (React component)
- `JSONTextarea` - textarea z walidacją JSON i podświetlaniem składni
- `FormatJSONButton` - przycisk formatowania JSON
- `SubmissionHelp` - pomoc dotycząca formatu JSON
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Walidacja: real-time validation przez Zod (zgodna z API), podświetlanie błędów składni JSON
- Formatowanie: przycisk do automatycznego formatowania JSON
- Komunikaty: komunikat o sukcesie wysłania zgłoszenia, informacja o czasie oczekiwania na akceptację
- Limit zgłoszeń: sprawdzanie limitu przed wysłaniem, komunikat gdy limit przekroczony (429 z API)
- Obsługa błędów: wyświetlanie błędów walidacji i błędów API
- Dostępność: semantyczne formularze, aria-labels, keyboard navigation
- Autoryzacja: dostęp tylko dla zalogowanych użytkowników
- API: `POST /api/v1/submissions`

**Mapowanie do historyjek użytkownika**: US-010

---

### 2.9 Moje zgłoszenia (`/my-submissions`)

**Główny cel**: Wyświetlenie listy własnych zgłoszeń użytkownika z możliwością śledzenia ich statusu.

**Kluczowe informacje do wyświetlenia**:
- Lista zgłoszeń z datą utworzenia, statusem (pending/accepted/rejected), datą recenzji (jeśli zrecenzowane)
- Filtrowanie według statusu
- Podgląd danych JSON (opcjonalnie, w rozwijanej sekcji)
- Komunikat o przyczynie odrzucenia (jeśli rejected)
- Paginacja

**Kluczowe komponenty widoku**:
- `MySubmissionsList` - lista zgłoszeń użytkownika
- `SubmissionCard` - karta zgłoszenia z statusem i szczegółami
- `StatusFilter` - filtr statusu (pending/accepted/rejected)
- `Pagination` - paginacja (Shadcn/ui)
- `EmptyState` - komunikat gdy brak zgłoszeń
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Responsywność: lista kart na mobile, tabela na desktop
- Filtrowanie: dropdown z opcjami statusu
- Loading state: Skeleton components
- Paginacja: synchronizacja z URL query params, domyślny page_size 20
- Dostępność: semantyczne listy, aria-labels
- Autoryzacja: dostęp tylko dla zalogowanych użytkowników
- API: `GET /api/v1/me/submissions?status={filter}&page={page}&page_size={size}`

**Mapowanie do historyjek użytkownika**: US-010 (rozszerzenie)

---

### 2.10 Panel administracyjny - Zgłoszenia (`/admin/submissions`)

**Główny cel**: Wyświetlenie listy wszystkich zgłoszeń użytkowników z możliwością akceptacji/odrzucenia przez administratora.

**Kluczowe informacje do wyświetlenia**:
- Lista wszystkich zgłoszeń z autorem, datą zgłoszenia, statusem
- Podgląd danych JSON każdego zgłoszenia
- Filtrowanie według statusu (pending/accepted/rejected)
- Sortowanie według daty zgłoszenia (najnowsze na górze)
- Przyciski "Akceptuj" i "Odrzuć" dla każdego zgłoszenia
- Pole komentarza przy odrzuceniu (opcjonalne)
- Paginacja

**Kluczowe komponenty widoku**:
- `AdminSubmissionsList` - lista zgłoszeń dla admina
- `SubmissionReviewCard` - karta zgłoszenia z przyciskami akceptacji/odrzucenia
- `SubmissionPreview` - podgląd danych JSON
- `StatusFilter` - filtr statusu
- `Pagination`
- `EmptyState`
- `AdminSidebar` - sidebar navigation dla panelu admina
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Responsywność: lista kart na mobile, tabela na desktop
- Filtrowanie i sortowanie: dropdown z opcjami statusu, sortowanie domyślnie według daty (desc)
- Podgląd JSON: rozwijana sekcja z formatowanym JSON
- Potwierdzenie: dialog potwierdzenia przed akceptacją/odrzuceniem
- Loading state: Skeleton components
- Paginacja: domyślny page_size 20 dla admina
- Dostępność: semantyczne listy, aria-labels, keyboard navigation
- Autoryzacja: dostęp tylko dla administratorów, przekierowanie na login przy braku uprawnień (403 z API)
- API: `GET /api/v1/admin/submissions?status={filter}&page={page}&page_size={size}`, `PATCH /api/v1/admin/submissions/{submission_id}`

**Mapowanie do historyjek użytkownika**: US-013, US-014

---

### 2.11 Panel administracyjny - Logi AI (`/admin/ai-logs`)

**Główny cel**: Wyświetlenie logów działań AI z możliwością filtrowania i wyszukiwania dla monitorowania automatycznych aktualizacji składów.

**Kluczowe informacje do wyświetlenia**:
- Chronologiczna lista działań AI (najnowsze na górze)
- Każdy wpis zawiera: datę, źródło, typ działania, wynik, czas wykonania
- Filtrowanie według typu działania (search/update/analysis/error) i statusu wyniku (success/failure/partial)
- Filtrowanie według zakresu dat (from/to)
- Wyszukiwanie po frazie (w źródle lub danych wynikowych)
- Eksport logów do pliku tekstowego (opcjonalnie)
- Paginacja

**Kluczowe komponenty widoku**:
- `AiLogsList` - lista logów AI
- `AiLogCard` - karta logu z szczegółami
- `AiLogFilters` - filtry (typ działania, status wyniku, zakres dat)
- `SearchInput` - pole wyszukiwania
- `ExportButton` - przycisk eksportu (opcjonalnie)
- `Pagination`
- `EmptyState`
- `AdminSidebar`
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Responsywność: lista kart na mobile, tabela na desktop
- Filtrowanie: multiple filters z możliwością kombinacji
- Wyszukiwanie: real-time search po frazie
- Eksport: opcjonalna funkcja eksportu do pliku tekstowego
- Loading state: Skeleton components
- Paginacja: domyślny page_size 20
- Dostępność: semantyczne listy, aria-labels
- Autoryzacja: dostęp tylko dla administratorów
- API: `GET /api/v1/admin/ai/logs?action_type={type}&result_status={status}&from={timestamp}&to={timestamp}&page={page}&page_size={size}`, `GET /api/v1/admin/ai/logs/{log_id}` (dla szczegółów)

**Mapowanie do historyjek użytkownika**: US-015

---

### 2.12 Panel administracyjny - Edycja danych (`/admin/data`)

**Główny cel**: Umożliwienie administratorowi ręcznego dodawania/edycji danych (zawodników, trenerów, klubów, lig) w celu poprawy błędów lub uzupełnienia brakujących informacji.

**Kluczowe informacje do wyświetlenia**:
- Formularze dodawania/edycji dla każdego typu encji (zawodnicy, trenerzy, kluby, ligi)
- Walidacja poprawności wprowadzanych danych
- Potwierdzenie przed zapisaniem zmian
- Informacja o autorze modyfikacji (log zmian)

**Kluczowe komponenty widoku**:
- `AdminDataEditor` - główny komponent edytora danych
- `EntityTabs` - zakładki dla różnych typów encji (Players/Coaches/Clubs/Leagues)
- `EntityForm` - formularz dodawania/edycji encji
- `EntityList` - lista encji z możliwością edycji
- `ConfirmDialog` - dialog potwierdzenia przed zapisaniem
- `AdminSidebar`
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Responsywność: formularze dostosowane do mobile
- Walidacja: real-time validation przez Zod (zgodna z API)
- Potwierdzenie: dialog przed zapisaniem zmian
- Loading state: Skeleton components
- Obsługa błędów: wyświetlanie błędów walidacji i błędów API
- Dostępność: semantyczne formularze, aria-labels
- Autoryzacja: dostęp tylko dla administratorów
- API: `POST /api/v1/admin/players`, `PATCH /api/v1/admin/players/{player_id}`, analogicznie dla innych encji (opcjonalne w MVP)

**Mapowanie do historyjek użytkownika**: US-016

**Uwaga**: Ten widok jest opcjonalny w MVP zgodnie z notatkami ("najprostszy możliwy panel admina"). Może być pominięty w pierwszej fazie, jeśli edycja danych nie jest krytyczna.

---

### 2.13 Strona błędu 404 (`/404`)

**Główny cel**: Wyświetlenie przyjaznej strony błędu, gdy użytkownik próbuje uzyskać dostęp do nieistniejącej strony.

**Kluczowe informacje do wyświetlenia**:
- Przyjazny komunikat o błędzie 404
- Informacja o możliwych przyczynach błędu
- Link powrotny na stronę główną
- Sugestie dotyczące dalszych działań

**Kluczowe komponenty widoku**:
- `Error404` - komponent strony błędu 404
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Spójny design: zachowanie spójnego designu ze stroną
- Przyjazny komunikat: zrozumiały dla użytkownika
- Link powrotny: wyraźny link do strony głównej
- Dostępność: semantyczne HTML, aria-labels

**Mapowanie do historyjek użytkownika**: US-017

---

### 2.14 Strona błędu 500 (`/500`)

**Główny cel**: Wyświetlenie przyjaznej strony błędu, gdy wystąpi błąd serwera.

**Kluczowe informacje do wyświetlenia**:
- Przyjazny komunikat o błędzie 500
- Informacja o tym, że problem jest po stronie serwera
- Sugestia spróbowania ponownie za chwilę
- Możliwość zgłoszenia problemu do administratora (opcjonalnie)

**Kluczowe komponenty widoku**:
- `Error500` - komponent strony błędu 500
- `Header`, `Footer`

**UX, dostępność i względy bezpieczeństwa**:
- Spójny design: zachowanie spójnego designu ze stroną
- Przyjazny komunikat: zrozumiały dla użytkownika, bez technicznych szczegółów
- Sugestie: informacja o możliwości spróbowania ponownie
- Dostępność: semantyczne HTML, aria-labels

**Mapowanie do historyjek użytkownika**: US-018

---

## 3. Mapa podróży użytkownika

### 3.1 Przepływ główny (niezalogowany/zalogowany użytkownik)

**Krok 1: Strona główna**
- Użytkownik wchodzi na stronę główną (`/`)
- Widzi ligi pogrupowane według krajów z flagami
- Wybiera ligę klikając w kartę ligi

**Krok 2: Lista klubów w lidze**
- Użytkownik jest przekierowany do `/leagues/[league_id]`
- Widzi alfabetycznie posortowaną listę klubów w lidze
- Wybiera klub klikając w kartę klubu

**Krok 3: Widok składu klubu**
- Użytkownik jest przekierowany do `/clubs/[club_id]`
- Widzi skład klubu dla aktualnego sezonu (domyślnie)
- Może przełączyć sezon używając dropdown
- Może sortować tabelę klikając w nagłówki kolumn
- Jeśli zalogowany, może polubić klub klikając w ikonę serca
- Klikając w zawodnika, przechodzi do profilu zawodnika

**Krok 4: Profil zawodnika**
- Użytkownik jest przekierowany do `/players/[player_id]`
- Widzi podstawowe dane zawodnika i historię klubów
- Może wrócić do składu klubu klikając w link powrotny lub breadcrumbs

### 3.2 Przepływ zalogowanego użytkownika

**Dodatkowe funkcje dostępne po zalogowaniu:**

**Ulubione kluby:**
- Użytkownik może polubić klub na stronie składu klubu (ikona serca)
- Może przeglądać listę ulubionych klubów w `/favorites`
- Może usunąć klub z ulubionych z listy lub ze strony klubu

**Zgłaszanie składów:**
- Użytkownik może zgłosić brakujący skład w `/submit-roster`
- Wypełnia formularz z danymi JSON
- Otrzymuje potwierdzenie wysłania zgłoszenia
- Może śledzić status swoich zgłoszeń w `/my-submissions`

**Wylogowanie:**
- Użytkownik może się wylogować z menu użytkownika w headerze
- Po wylogowaniu jest przekierowany na stronę główną

### 3.3 Przepływ administratora

**Logowanie administratora:**
- Administrator loguje się przez standardowy formularz logowania
- System weryfikuje rolę administratora (`is_admin()`)
- Po udanym logowaniu administrator ma dostęp do panelu administracyjnego

**Panel administracyjny:**
- Administrator wchodzi do `/admin/submissions` aby przeglądać zgłoszenia użytkowników
- Może filtrować zgłoszenia według statusu
- Może akceptować/odrzucać zgłoszenia z opcjonalnym komentarzem
- Administrator wchodzi do `/admin/ai-logs` aby monitorować logi AI
- Może filtrować logi według typu działania, statusu wyniku, zakresu dat
- Może wyszukiwać po frazie
- Opcjonalnie: administrator może edytować dane w `/admin/data`

### 3.4 Obsługa błędów i edge cases

**Brak danych:**
- Gdy liga nie ma klubów dla sezonu → Empty state z komunikatem
- Gdy klub nie ma składu dla sezonu → Empty state z komunikatem (404 z API traktowany jako empty state)
- Gdy zawodnik nie ma historii → Empty state w sekcji historii

**Błędy autentykacji:**
- Gdy użytkownik próbuje uzyskać dostęp do chronionego widoku bez logowania → przekierowanie na `/login` z return URL
- Gdy token wygasł → automatyczne przekierowanie na login
- Gdy użytkownik próbuje uzyskać dostęp do panelu admina bez uprawnień → przekierowanie na stronę główną z komunikatem (403)

**Błędy API:**
- Błędy 400 (nieprawidłowe dane) → toast notification z komunikatem błędu
- Błędy 404 (nie znaleziono) → empty state lub strona 404
- Błędy 500 (błąd serwera) → strona 500
- Błędy sieciowe → toast notification z sugestią spróbowania ponownie

**Limity i walidacja:**
- Gdy użytkownik przekroczy limit zgłoszeń (10/dzień) → komunikat w formularzu, blokada wysłania (429 z API)
- Gdy JSON w formularzu zgłoszeń jest niepoprawny → real-time validation z podświetlaniem błędów

---

## 4. Układ i struktura nawigacji

### 4.1 Header (główna nawigacja)

**Struktura header:**
- Logo/nazwa aplikacji (link do strony głównej)
- Menu nawigacyjne (dla zalogowanych użytkowników):
  - Link do ulubionych klubów (`/favorites`)
  - Link do moich zgłoszeń (`/my-submissions`)
  - Link do formularza zgłaszania (`/submit-roster`)
- Menu użytkownika (dropdown Shadcn/ui):
  - Dla niezalogowanych: "Zaloguj się", "Zarejestruj się"
  - Dla zalogowanych: email użytkownika, "Ulubione", "Moje zgłoszenia", "Wyloguj się"
  - Dla administratorów: dodatkowo "Panel administracyjny"
- Hamburger menu na mobile (Shadcn/ui Sheet)

**Responsywność:**
- Desktop: pełne menu nawigacyjne
- Mobile: hamburger menu z rozwijanym panelem

### 4.2 Breadcrumbs navigation

**Struktura breadcrumbs:**
- Strona główna → [Liga] → [Klub] → [Zawodnik]
- Wszystkie poziomy są klikalne (linki do poprzednich widoków)
- Responsywność: na mobile tylko ostatni poziom z przyciskiem "Wstecz"

**Komponenty:**
- `Breadcrumbs` - komponent Shadcn/ui z dostosowaniem do mobile

### 4.3 Sidebar (panel administracyjny)

**Struktura sidebar:**
- Linki do sekcji panelu admina:
  - Zgłoszenia (`/admin/submissions`)
  - Logi AI (`/admin/ai-logs`)
  - Edycja danych (`/admin/data`) - opcjonalnie
- Aktywna sekcja jest wyróżniona wizualnie
- Responsywność: sidebar ukryty na mobile, hamburger menu zamiast tego

**Komponenty:**
- `AdminSidebar` - sidebar navigation dla panelu admina

### 4.4 Footer

**Struktura footer:**
- Linki do ważnych stron (opcjonalnie)
- Informacje o aplikacji
- Linki do polityki prywatności/regulaminu (opcjonalnie)

---

## 5. Kluczowe komponenty

### 5.1 Komponenty layout

**Header:**
- `Header` - główna nawigacja z menu użytkownika
- `UserMenu` - dropdown menu użytkownika (Shadcn/ui DropdownMenu)
- `MobileMenu` - hamburger menu na mobile (Shadcn/ui Sheet)

**Footer:**
- `Footer` - stopka aplikacji

**Layout:**
- `MainLayout` - główny layout dla publicznych stron
- `AuthLayout` - layout dla stron autentykacji
- `AdminLayout` - layout dla panelu administracyjnego z sidebar

### 5.2 Komponenty UI (Shadcn/ui)

**Podstawowe komponenty:**
- `Button` - przyciski
- `Input` - pola tekstowe
- `Textarea` - pola tekstowe wieloliniowe
- `Select` - dropdown select
- `Table` - tabele
- `Card` - karty
- `Dialog` - dialogi
- `Toast` - powiadomienia toast
- `Skeleton` - loading states
- `Breadcrumb` - breadcrumbs
- `Pagination` - paginacja
- `DropdownMenu` - menu dropdown
- `Sheet` - panel boczny (mobile menu)

### 5.3 Komponenty biznesowe (features)

**Nawigacja:**
- `Breadcrumbs` - breadcrumbs navigation z responsywnością
- `SeasonSelector` - dropdown sezonów (React component)

**Dane:**
- `RosterTable` - tabela składu z sortowaniem
- `RosterTableMobile` - card view składu na mobile
- `StaffSection` - sekcja staff/trenerów
- `PlayerProfile` - profil zawodnika
- `PlayerHistoryTimeline` - timeline historii klubów zawodnika
- `LeaguesGrid` - siatka lig z flagami krajów
- `ClubsList` - lista klubów
- `FavoriteClubsList` - lista ulubionych klubów

**Interakcje:**
- `FavoriteButton` - przycisk polubienia klubu
- `SubmissionForm` - formularz zgłaszania składu
- `JSONTextarea` - textarea z walidacją JSON
- `AdminSubmissionsList` - lista zgłoszeń dla admina
- `AiLogsList` - lista logów AI

**Pomocnicze:**
- `EmptyState` - komponenty dla pustych stanów
- `CountryFlag` - wrapper dla flag krajów z fallback
- `LoadingSkeleton` - skeleton components dla różnych widoków

### 5.4 Komponenty autentykacji

**Formularze:**
- `LoginForm` - formularz logowania
- `SignupForm` - formularz rejestracji

**Context:**
- `AuthProvider` - React Context API do zarządzania stanem sesji Supabase

### 5.5 Komponenty obsługi błędów

**Strony błędów:**
- `Error404` - strona błędu 404
- `Error500` - strona błędu 500

**Komponenty:**
- `ErrorBoundary` - globalny error boundary dla błędów React
- `ToastNotifications` - system toast notifications dla błędów API

---

## 6. Zarządzanie stanem i integracja z API

### 6.1 React Query (TanStack Query)

**Konfiguracja:**
- Query client z różnymi czasami cache:
  - Dane statyczne (ligi, sezony, role trenerskie): 1h
  - Dane dynamiczne (składy, profile): 5min
- Shared query keys dla synchronizacji (np. ulubione kluby)
- Automatyczna inwalidacja cache po mutacjach

**Query hooks:**
- `useLeagues(season)` - lista lig
- `useLeagueClubs(leagueId, season)` - lista klubów w lidze
- `useClubRoster(clubId, season)` - skład klubu
- `usePlayer(playerId)` - profil zawodnika
- `usePlayerHistory(playerId)` - historia klubów zawodnika
- `useFavoriteClubs()` - ulubione kluby użytkownika
- `useMySubmissions(status, page)` - moje zgłoszenia
- `useAdminSubmissions(status, page)` - zgłoszenia dla admina
- `useAiLogs(filters, page)` - logi AI

**Mutation hooks:**
- `useAddFavoriteClub()` - dodanie klubu do ulubionych
- `useRemoveFavoriteClub()` - usunięcie klubu z ulubionych
- `useCreateSubmission()` - utworzenie zgłoszenia
- `useReviewSubmission()` - akceptacja/odrzucenie zgłoszenia (admin)

### 6.2 React Context API

**AuthContext:**
- Stan sesji użytkownika (Supabase Auth)
- Funkcje logowania/wylogowania
- Sprawdzanie roli administratora
- Dostęp do tokenu JWT dla żądań API

### 6.3 API Client

**Struktura:**
- `src/lib/api/client.ts` - konfiguracja base URL i interceptors dla JWT
- `src/lib/api/players.ts` - funkcje API dla zawodników
- `src/lib/api/clubs.ts` - funkcje API dla klubów
- `src/lib/api/leagues.ts` - funkcje API dla lig
- `src/lib/api/favorites.ts` - funkcje API dla ulubionych
- `src/lib/api/submissions.ts` - funkcje API dla zgłoszeń
- `src/lib/api/admin.ts` - funkcje API dla panelu admina

**Helper functions:**
- `src/lib/utils/validation.ts` - wspólne schematy Zod
- `src/lib/utils/formatting.ts` - formatowanie dat, liczb, etc.
- `src/lib/utils/errors.ts` - mapowanie błędów API na komunikaty użytkownika

---

## 7. Responsywność i dostępność

### 7.1 Responsywność

**Breakpoints:**
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

**Strategia:**
- Mobile-first approach
- Tabela składu: card view na mobile zamiast poziomego scrollu
- Header: hamburger menu na mobile
- Breadcrumbs: tylko ostatni poziom na mobile z przyciskiem "Wstecz"
- Timeline historii zawodnika: lista pionowa na mobile, timeline z liniami na desktop
- Sidebar admina: ukryty na mobile, hamburger menu zamiast tego

### 7.2 Dostępność (a11y)

**Wymagania:**
- Semantic HTML (`<table>`, `<thead>`, `<tbody>` z odpowiednimi scope)
- Aria-labels dla wszystkich interaktywnych elementów
- Keyboard navigation (Tab, Enter, Escape)
- WCAG AA compliance (kontrast kolorów)
- Wykorzystanie dostępnych komponentów Shadcn/ui (zgodnych z a11y)

**Implementacja:**
- Wszystkie przyciski i linki mają aria-labels
- Formularze mają odpowiednie labelki i aria-describedby dla błędów
- Tabele mają odpowiednie scope dla nagłówków
- Dialogi i modale są zarządzane przez focus trap

---

## 8. Loading states i empty states

### 8.1 Loading states

**Strategia:**
- Shadcn/ui Skeleton components dla wszystkich widoków
- Minimum 200ms display time (unikanie migotania)
- Spójne wzorce dla wszystkich widoków

**Przykłady:**
- `RosterTableSkeleton` - skeleton dla tabeli składu
- `PlayerProfileSkeleton` - skeleton dla profilu zawodnika
- `LeaguesGridSkeleton` - skeleton dla siatki lig

### 8.2 Empty states

**Komponent `EmptyState`:**
- Ikona
- Tytuł
- Opis
- CTA (call-to-action) - opcjonalnie
- Spójny design w całej aplikacji

**Przykłady:**
- Brak lig w sezonie
- Brak klubów w lidze
- Brak składu dla sezonu
- Brak ulubionych klubów
- Brak zgłoszeń

---

## 9. Obsługa błędów

### 9.1 Błędy API

**Strategia:**
- Toast notifications (Shadcn/ui Toast) dla błędów API
- Mapowanie kodów błędów na czytelne komunikaty:
  - 400: "Nieprawidłowe dane"
  - 401: "Wymagane logowanie" (z przekierowaniem)
  - 403: "Brak uprawnień" (dla admina)
  - 404: Empty state lub strona 404
  - 429: "Limit zgłoszeń przekroczony"
  - 500: Strona 500

### 9.2 Błędy React

**Strategia:**
- Globalny Error Boundary dla błędów React
- Fallback UI z komunikatem błędu i możliwością odświeżenia strony

### 9.3 Błędy walidacji

**Strategia:**
- Real-time validation przez Zod
- Inline errors w formularzach
- Podświetlanie błędów w polach formularzy
- Mapowanie błędów Supabase na polskie komunikaty

---

## 10. Bezpieczeństwo

### 10.1 Autentykacja

**Mechanizm:**
- Supabase Auth bezpośrednio przez Supabase JS SDK (nie przez REST API)
- JWT tokens automatycznie dołączane do żądań API przez interceptors
- Sprawdzanie roli administratora przez `raw_user_meta_data->>'role' = 'admin'`

### 10.2 Autoryzacja

**Strategia:**
- Middleware do sprawdzania autoryzacji dla chronionych routes
- Przekierowanie na login przy 401
- Przekierowanie na stronę główną przy 403 (brak uprawnień admina)
- RLS policies Supabase jako ostatnia linia obrony

### 10.3 Walidacja

**Strategia:**
- Zod schemas na poziomie API i frontendu
- Runtime validation przed wysłaniem danych
- Sanityzacja danych wejściowych

---

## 11. Mapowanie historyjek użytkownika do widoków

| Historyjka | Widok | Komponenty kluczowe |
|------------|-------|---------------------|
| US-001: Przeglądanie dostępnych lig | Strona główna (`/`) | `LeaguesGrid`, `CountrySection`, `LeagueCard` |
| US-002: Wybór i przeglądanie klubu | Lista klubów (`/leagues/[league_id]`) | `ClubsList`, `ClubCard` |
| US-003: Przeglądanie składu klubu | Widok składu (`/clubs/[club_id]`) | `RosterTable`, `SeasonSelector` |
| US-004: Przełączanie między sezonami | Widok składu (`/clubs/[club_id]`) | `SeasonSelector` |
| US-005: Przeglądanie profilu zawodnika | Profil zawodnika (`/players/[player_id]`) | `PlayerProfile`, `PlayerHistoryTimeline` |
| US-006: Rejestracja użytkownika | Strona rejestracji (`/signup`) | `SignupForm` |
| US-007: Logowanie użytkownika | Strona logowania (`/login`) | `LoginForm` |
| US-008: Polubienie klubu | Widok składu (`/clubs/[club_id]`) | `FavoriteButton` |
| US-009: Przeglądanie ulubionych klubów | Lista ulubionych (`/favorites`) | `FavoriteClubsList` |
| US-010: Zgłaszanie brakującego składu | Formularz zgłaszania (`/submit-roster`) | `SubmissionForm`, `JSONTextarea` |
| US-011: Wylogowanie użytkownika | Header (menu użytkownika) | `UserMenu` |
| US-012: Logowanie administratora | Strona logowania (`/login`) | `LoginForm` (z weryfikacją roli) |
| US-013: Przeglądanie zgłoszeń | Panel admina - Zgłoszenia (`/admin/submissions`) | `AdminSubmissionsList` |
| US-014: Akceptacja/odrzucenie zgłoszenia | Panel admina - Zgłoszenia (`/admin/submissions`) | `SubmissionReviewCard` |
| US-015: Przeglądanie logów AI | Panel admina - Logi AI (`/admin/ai-logs`) | `AiLogsList` |
| US-016: Ręczne dodawanie/edycja danych | Panel admina - Edycja danych (`/admin/data`) | `AdminDataEditor` (opcjonalnie) |
| US-017: Obsługa błędów 404 | Strona błędu 404 (`/404`) | `Error404` |
| US-018: Obsługa błędów serwera | Strona błędu 500 (`/500`) | `Error500` |

---

## 12. Rozwiązanie punktów bólu użytkownika

### 12.1 Rozproszone dane o składach

**Rozwiązanie:**
- Centralna baza danych z wszystkimi składami w jednym miejscu
- Łatwa nawigacja: Strona główna → Liga → Klub → Skład
- Breadcrumbs navigation dla łatwego powrotu

### 12.2 Brak historii transferów

**Rozwiązanie:**
- Timeline historii klubów zawodnika z oznaczeniami transferów
- Wskaźniki transferów w składzie (wyszarzenie zawodników z `is_player_changed_the_club: true`)

### 12.3 Czasochłonne przeszukiwanie

**Rozwiązanie:**
- Hierarchiczna struktura nawigacji
- Ulubione kluby dla szybkiego dostępu
- Breadcrumbs dla łatwego powrotu

### 12.4 Trudności w śledzeniu zmian

**Rozwiązanie:**
- Dropdown sezonów dla łatwego przełączania między sezonami
- Porównywanie składów między sezonami w jednym miejscu

### 12.5 Brak możliwości porównywania

**Rozwiązanie:**
- Dropdown sezonów umożliwiający szybkie przełączanie
- Historia klubów zawodnika pokazująca wszystkie sezony

### 12.6 Niedostępność historycznych danych

**Rozwiązanie:**
- Historia klubów zawodnika z chronologicznym wyświetlaniem
- Dostęp do wszystkich sezonów dla każdego klubu

---

## 13. Nierozwiązane kwestie i założenia

### 13.1 Definicja "aktualnego sezonu"

**Założenie:**
- Aktualny sezon to najnowszy sezon z bazy danych (z `GET /api/v1/seasons`, sortowanie DESC, pierwszy wynik)
- Alternatywnie: sezon określony przez datę (obecna data między datami rozpoczęcia i zakończenia sezonu) - wymaga dodatkowego pola w bazie danych

**Rekomendacja:**
- W MVP: najnowszy sezon z bazy danych
- W przyszłości: sezon określony przez datę

### 13.2 Obsługa błędów API przy braku danych

**Założenie:**
- 404 z API dla braku składu dla sezonu traktowany jako empty state (nie jako błąd)
- Wyświetlany jest komunikat: "Klub nie ma składu dla tego sezonu"

### 13.3 Limit zgłoszeń użytkownika

**Założenie:**
- Limit 10 zgłoszeń/dzień/użytkownik sprawdzany przed wysłaniem formularza
- Komunikat w formularzu gdy limit przekroczony
- Blokada wysłania formularza (429 z API)

### 13.4 Panel admina - zakres funkcjonalności

**Założenie:**
- W MVP: tylko przeglądanie i akceptacja zgłoszeń, monitoring logów AI
- Edycja danych opcjonalna (może być pominięta w pierwszej fazie)

### 13.5 Formatowanie dat

**Założenie:**
- Format polski: DD.MM.YYYY
- Wyświetlanie wieku zawodnika (obliczane z daty urodzenia)
- Daty w historii: format sezonu (YYYY/YYYY+1)

### 13.6 Wyszukiwanie i filtrowanie

**Założenie:**
- W MVP: brak wyszukiwarki zaawansowanej (zgodnie z PRD)
- Podstawowe filtrowanie w panelu admina (status zgłoszeń, typ działania AI)
- Sortowanie w tabeli składu (kliknięcie w nagłówek kolumny)

---

**Koniec dokumentu**

