# Dokument wymagań produktu (PRD) - Volleyball Teams Knowledge Base

## 1. Przegląd produktu

Volleyball Teams Knowledge Base to kompleksowa baza wiedzy o składach siatkarskich, która centralizuje rozproszone i niepełne dane z różnych źródeł internetowych. Narzędzie zostało przygotowane z pomocą sztucznej inteligencji i oferuje użytkownikom kompletną i aktualną informację o zawodnikach, trenerach i klubach z różnych lig światowych.

Aplikacja webowa umożliwia przeglądanie składów klubów w podziale na sezony, śledzenie historii transferów zawodników oraz zgłaszanie brakujących danych przez społeczność użytkowników. System kont pozwala na personalizację doświadczenia poprzez możliwość oznaczania ulubionych klubów.

Kluczową wartością produktu jest zastąpienie czasochłonnego przeszukiwania wielu źródeł jednym, centralnym miejscem z wiarygodnymi i aktualnymi danymi o światowej siatkówce klubowej.

## 2. Problem użytkownika

Miłośnicy siatkówki, dziennikarze sportowi, analitycy i fani klubów borykają się z następującymi problemami:

- Dane o składach drużyn są rozproszone po różnych serwisach internetowych i często są niepełne lub nieaktualne
- Brak centralnego źródła informacji o historii transferów zawodników między klubami
- Czasochłonne przeszukiwanie wielu stron w poszukiwaniu kompletnych składów drużyn
- Trudności w śledzeniu zmian w składach w trakcie trwania sezonu
- Brak możliwości porównywania składów między różnymi sezonami w jednym miejscu
- Niedostępność historycznych danych o zawodnikach i ich karierze klubowej

Te problemy prowadzą do frustracji użytkowników, utraty czasu oraz podejmowania decyzji na podstawie niepełnych informacji.

## 3. Wymagania funkcjonalne

### 3.1 Struktura bazy danych

- Tabela Player: przechowywanie danych zawodników (imię, nazwisko, data urodzenia, wzrost, waga, zasięg w ataku, zasięg w bloku, kraj pochodzenia, pozycja)
- Tabela Coach: dane trenerów
- Tabela Leagues: informacje o ligach
- Tabela Clubs: dane klubów sportowych
- Tabela Seasons: definicje sezonów rozgrywkowych
- Tabela PlayersSeasons: powiązania zawodnik-klub-sezon z flagą DidHeChangeTheClub (domyślnie 0)
- Tabela CoachesSeasons: powiązania trener-klub-sezon z flagą DidHeChangeTheClub (domyślnie 0)
- Tabela SeasonsLeagues: powiązania sezon-liga-klub

### 3.2 Interfejs użytkownika

- Strona główna z ikonami flag krajów i nazwami dostępnych lig w aktualnym sezonie
- Widok klubu z tabelą składu zawierającą: numer koszulki, imię i nazwisko, data urodzenia, wzrost, waga, zasięg w ataku, zasięg w bloku, kraj (ikona flagi), pozycja
- Dropdown do przełączania między sezonami w widoku klubu
- Profil zawodnika z podstawowymi danymi i chronologiczną historią klubów
- Sortowanie składu domyślnie według numerów koszulek z możliwością zmiany kryteriów

### 3.3 System użytkowników

- Rejestracja i logowanie użytkowników
- Funkcjonalność polubienia klubów (ikona serca) z zapisem w relacji użytkownik-klub
- Widok listy ulubionych klubów dla zalogowanych użytkowników
- Textarea do zgłaszania brakujących składów w formacie JSON z walidacją

### 3.4 Panel administracyjny

- System logowania dla administratora
- Interfejs do akceptacji/odrzucenia zgłoszeń użytkowników
- CRUD (Create, Read, Update, Delete) dla wszystkich encji w systemie:
  - Ligi (Leagues): dodawanie, edycja, usuwanie lig
  - Kluby (Clubs): dodawanie, edycja, usuwanie klubów z możliwością przypisania do ligi przez dropdown
  - Sezony (Seasons): dodawanie, edycja, usuwanie sezonów
  - Zawodnicy (Players): dodawanie, edycja, usuwanie zawodników z możliwością przypisania do klubu i sezonu przez dropdown
  - Trenerzy (Coaches): dodawanie, edycja, usuwanie trenerów z możliwością przypisania do klubu i sezonu przez dropdown
- Formularz dla każdej encji z polami odpowiadającymi kolumnom w bazie danych
- Walidacja wprowadzanych danych przed zapisem
- Potwierdzenie przed usunięciem rekordów
- Powiązania między encjami (np. zawodnik-klub-sezon) zarządzane przez dropdown w formularzu edycji encji nadrzędnej

## 4. Granice produktu

### 4.1 Funkcjonalności wyłączone z MVP

- Edycja składów przez użytkowników końcowych
- Funkcje społecznościowe i system komentarzy
- Szczegółowe statystyki zawodników poza podstawowymi danymi
- Aplikacje mobilne (tylko wersja webowa)
- Wyszukiwarka zaawansowana
- Eksport danych
- System powiadomień
- Analityka użytkowania
- Automatyczne zbieranie i aktualizowanie danych przez AI (planowane na kolejne etapy projektu)

### 4.2 Ograniczenia techniczne

- Skupienie na kilku podstawowych ligach w fazie MVP
- Brak optymalizacji wydajności zapytań (priorytet na prostotę architektury)
- Jeden poziom uprawnień administratora
- 30-dniowy okres przechowywania zgłoszeń użytkowników po decyzji administratora

### 4.3 Ograniczenia biznesowe

- Brak planów monetyzacji w pierwszej fazie
- Projekt realizowany po godzinach pracy z ograniczonymi zasobami
- Timeline: kilka godzin na implementację podstawowej funkcjonalności

## 5. Historyjki użytkowników

### US-001: Przeglądanie dostępnych lig

Jako użytkownik chcę zobaczyć dostępne ligi na stronie głównej, aby móc wybrać interesującą mnie ligę.

Kryteria akceptacji:

- Strona główna wyświetla ikony flag krajów z nazwami lig
- Ligi są pogrupowane według aktualnego sezonu
- Kliknięcie w ligę przekierowuje do listy klubów w tej lidze
- Interfejs jest responsywny i działa na różnych rozmiarach ekranów

### US-002: Wybór i przeglądanie klubu

Jako użytkownik chcę wybrać klub z listy, aby zobaczyć jego aktualny skład.

Kryteria akceptacji:

- Lista klubów w lidze jest alfabetycznie posortowana
- Kliknięcie w klub przekierowuje do widoku składu
- Wyświetlany jest aktualny sezon jako domyślny
- Informacje o klubie są widoczne (nazwa, liga, sezon)

### US-003: Przeglądanie składu klubu

Jako użytkownik chcę zobaczyć skład klubu w prostej tabeli, aby poznać podstawowe informacje o zawodnikach.

Kryteria akceptacji:

- Tabela zawiera kolumny: numer koszulki, imię i nazwisko, data urodzenia, wzrost, waga, zasięg w ataku, zasięg w bloku, kraj (flaga), pozycja
- Domyślne sortowanie według numerów koszulek
- Możliwość sortowania według innych kolumn przez kliknięcie w nagłówek
- Flagi krajów wyświetlane jako ikony z bibliotek frontendowych

### US-004: Przełączanie między sezonami klubu

Jako użytkownik chcę móc przełączać się między różnymi sezonami klubu, aby porównać składy w czasie.

Kryteria akceptacji:

- Dropdown z dostępnymi sezonami dla danego klubu
- Zmiana sezonu odświeża tabelę składu bez przeładowania strony
- Aktualny sezon jest domyślnie zaznaczony
- Jeśli klub nie ma danych dla danego sezonu, wyświetlany jest odpowiedni komunikat

### US-005: Przeglądanie profilu zawodnika

Jako użytkownik chcę kliknąć na zawodnika, aby zobaczyć jego szczegółowe informacje i historię klubową.

Kryteria akceptacji:

- Profil zawiera wszystkie podstawowe dane zawodnika
- Historia klubów wyświetlana chronologicznie (najnowsze na górze)
- Każda pozycja w historii zawiera: klub, sezon, flagę zmiany klubu w trakcie sezonu
- Link powrotny do składu klubu

### US-006: Rejestracja użytkownika

Jako nowy użytkownik chcę założyć konto, aby móc korzystać z funkcji personalizacji.

Kryteria akceptacji:

- Formularz rejestracji z polami: email, hasło, potwierdzenie hasła
- Walidacja poprawności emaila i siły hasła
- Komunikat o sukcesie rejestracji
- Przekierowanie do logowania po udanej rejestracji

### US-007: Logowanie użytkownika

Jako zarejestrowany użytkownik chcę się zalogować, aby uzyskać dostęp do spersonalizowanych funkcji.

Kryteria akceptacji:

- Formularz logowania z polami email i hasło
- Walidacja danych logowania
- Komunikat o błędzie przy nieprawidłowych danych
- Przekierowanie na stronę główną po udanym logowaniu
- Opcja "Zapamiętaj mnie"

### US-008: Polubienie klubu

Jako zalogowany użytkownik chcę móc polubić klub, aby dodać go do swojej listy ulubionych.

Kryteria akceptacji:

- Ikona serca widoczna na stronie klubu dla zalogowanych użytkowników
- Kliknięcie zmienia stan ikony (puste/wypełnione serce)
- Zmiana stanu zapisywana w bazie danych
- Komunikat potwierdzający dodanie/usunięcie z ulubionych

### US-009: Przeglądanie ulubionych klubów

Jako zalogowany użytkownik chcę zobaczyć listę moich ulubionych klubów, aby szybko do nich dotrzeć.

Kryteria akceptacji:

- Dedykowana strona z listą ulubionych klubów
- Link do tej strony widoczny w menu użytkownika
- Każdy klub na liście linkuje do jego aktualnego składu
- Możliwość usunięcia klubu z ulubionych bezpośrednio z listy

### US-010: Zgłaszanie brakującego składu

Jako zalogowany użytkownik chcę zgłosić brakujący skład, aby pomóc w uzupełnieniu bazy danych.

Kryteria akceptacji:

- Formularz z textarea do wprowadzenia danych w formacie JSON
- Walidacja poprawności składni JSON
- Komunikat o błędzie przy nieprawidłowym formacie
- Potwierdzenie wysłania zgłoszenia
- Informacja o czasie oczekiwania na akceptację administratora

### US-011: Wylogowanie użytkownika

Jako zalogowany użytkownik chcę się wylogować, aby bezpiecznie zakończyć sesję.

Kryteria akceptacji:

- Link/przycisk wylogowania widoczny w menu użytkownika
- Kliknięcie kończy sesję użytkownika
- Przekierowanie na stronę główną
- Komunikat potwierdzający wylogowanie

### US-012: Logowanie administratora

Jako administrator chcę się zalogować do panelu administracyjnego, aby zarządzać systemem.

Kryteria akceptacji:

- Oddzielny formularz logowania dla administratora
- Wyższe wymagania bezpieczeństwa (silne hasło obowiązkowe)
- Przekierowanie do panelu administracyjnego po udanym logowaniu
- Log próby logowania w systemie

### US-013: Przeglądanie zgłoszeń użytkowników

Jako administrator chcę zobaczyć listę zgłoszeń użytkowników, aby móc je zweryfikować i zaakceptować.

Kryteria akceptacji:

- Lista wszystkich oczekujących zgłoszeń
- Wyświetlanie: autora, daty zgłoszenia, podglądu danych JSON
- Sortowanie według daty zgłoszenia (najnowsze na górze)
- Filtrowanie według statusu (oczekujące/zaakceptowane/odrzucone)

### US-014: Akceptacja/odrzucenie zgłoszenia

Jako administrator chcę zaakceptować lub odrzucić zgłoszenie użytkownika, aby kontrolować jakość danych w systemie.

Kryteria akceptacji:

- Przyciski "Akceptuj" i "Odrzuć" dla każdego zgłoszenia
- Podgląd szczegółów zgłoszenia przed podjęciem decyzji
- Opcjonalne pole komentarza przy odrzuceniu
- Automatyczne usunięcie zgłoszenia po 30 dniach od decyzji
- Log działania w systemie

### US-015: Zarządzanie danymi w panelu administracyjnym

Jako administrator chcę móc dodawać, edytować i usuwać dane wszystkich encji w systemie, aby utrzymać bazę danych w aktualnym stanie.

Kryteria akceptacji:

- Lista dostępnych encji do zarządzania: Ligi, Kluby, Sezony, Zawodnicy, Trenerzy
- Widok listy rekordów dla każdej encji z opcjami dodawania, edycji i usuwania
- Formularze dodawania/edycji zawierające wszystkie pola z bazy danych
- Dropdown do wyboru powiązanych encji (np. przypisanie klubu do ligi, zawodnika do klubu i sezonu)
- Walidacja poprawności wprowadzanych danych przed zapisem
- Potwierdzenie przed usunięciem rekordu
- Komunikaty sukcesu/błędu po wykonaniu operacji
- Log zmian z informacją o autorze i czasie modyfikacji

### US-016: Obsługa błędów 404

Jako użytkownik chcę zobaczyć przyjazną stronę błędu, gdy próbuję uzyskać dostęp do nieistniejącej strony.

Kryteria akceptacji:

- Dedykowana strona 404 z przyjaznym komunikatem
- Link powrotny na stronę główną
- Informacja o możliwych przyczynach błędu
- Zachowanie spójnego designu ze stroną

### US-017: Obsługa błędów serwera

Jako użytkownik chcę zostać poinformowany o problemach serwera w sposób zrozumiały.

Kryteria akceptacji:

- Strona błędu 500 z odpowiednim komunikatem
- Informacja o tym, że problem jest po stronie serwera
- Sugestia spróbowania ponownie za chwilę
- Możliwość zgłoszenia problemu do administratora

## 6. Metryki sukcesu

### 6.1 Główne kryterium sukcesu

- Użytkownicy aktywnie korzystają z funkcjonalności przeglądania składów i dodawania ulubionych drużyn
- Minimum 80% klubów z podstawowych lig ma kompletne i aktualne składy

### 6.2 Wskaźniki zaangażowania użytkowników

- Użytkownicy aktywnie korzystają z funkcjonalności polubienia klubów (minimum 20% zarejestrowanych użytkowników ma przynajmniej jeden ulubiony klub)
- Średnio 3+ klubów polubione przez aktywnego użytkownika
- Tygodniowy powrót użytkowników na poziomie minimum 40%
- Minimum 10 zgłoszeń składów przez użytkowników miesięcznie po pierwszych 3 miesiącach
- 70%+ zgłoszonych przez użytkowników składów jest akceptowanych przez administratora

### 6.3 Wskaźniki jakości danych

- Pokrycie składów: minimum 80% klubów z podstawowych lig ma kompletne składy na aktualny sezon
- Aktualność danych: składy są aktualizowane na bieżąco przez administratora
- Dokładność danych: mniej niż 5% zgłoszeń błędów w danych przez użytkowników

### 6.4 Wskaźniki techniczne

- Dostępność systemu na poziomie 99%+ (maksymalnie 7 godzin przestoju miesięcznie)
- Czas ładowania strony poniżej 3 sekund dla 95% użytkowników
- Brak krytycznych błędów bezpieczeństwa

### 6.5 Wskaźniki administracyjne

- Średni czas odpowiedzi administratora na zgłoszenia nie przekracza 48 godzin
- Administrator efektywnie zarządza danymi wszystkich encji w systemie
- Baza danych jest konsekwentnie uzupełniana i aktualizowana

Sukces produktu będzie mierzony głównie przez aktywne wykorzystanie funkcji przeglądania składów, dodawania ulubionych drużyn oraz zgłaszania propozycji składów przez użytkowników, co potwierdzi wartość produktu jako centralnego źródła wiedzy o składach siatkarskich.
