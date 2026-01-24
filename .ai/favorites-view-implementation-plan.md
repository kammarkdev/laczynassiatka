# Plan implementacji widoku Ulubione kluby

## 1. Przegląd

Widok listy ulubionych klubów (`/favorites`) wyświetla listę ulubionych klubów zalogowanego użytkownika, umożliwiając szybki dostęp do ich składów. Wymaga autentykacji.

**Mapowanie do historyjek użytkownika**: US-009

## 2. Routing widoku

- **Ścieżka**: `/favorites`
- **Plik**: `src/pages/favorites.astro`
- **Layout**: `MainLayout`
- **Prerender**: `false`
- **Auth**: Wymagana (przekierowanie na `/login` jeśli niezalogowany)

## 3. Struktura komponentów

```
favorites.astro
├── MainLayout
├── Breadcrumbs
└── FavoriteClubsList (React component)
    ├── FavoriteClubCard[] (React component)
    └── EmptyState (React component)
```

## 4. Szczegóły komponentów

### FavoriteClubsList

- **Opis**: React component wyświetlający listę ulubionych klubów użytkownika.

- **Główne elementy**: 
  - `useQuery` do pobrania ulubionych klubów
  - `FavoriteClubCard[]`
  - `EmptyState` gdy brak ulubionych
  - Skeleton components

- **Obsługiwane interakcje**: Brak

- **Typy**: 
  - DTO: `ListMyFavoriteClubsResponseDto`

### FavoriteClubCard

- **Opis**: Karta klubu z możliwością usunięcia z ulubionych.

- **Główne elementy**: 
  - Nazwa klubu, miasto, flaga kraju
  - Link do `/clubs/[club_id]`
  - Przycisk usunięcia z ulubionych
  - Optymistyczne aktualizacje

- **Obsługiwane interakcje**: 
  - Kliknięcie w kartę → nawigacja do klubu
  - Kliknięcie w przycisk usunięcia → usunięcie z ulubionych

- **Typy**: 
  - Props: `{ club: FavoriteClubWithDetailsDto }`

## 5. Typy

- `ListMyFavoriteClubsResponseDto`
- `FavoriteClubWithDetailsDto`

## 6. Zarządzanie stanem

- React Query: `useFavoriteClubs()`, `useRemoveFavoriteClub()`
- Optymistyczne aktualizacje

## 7. Integracja API

- `GET /api/v1/me/favorite-clubs`
- `DELETE /api/v1/me/favorite-clubs/{club_id}`

## 8. Interakcje użytkownika

- Kliknięcie w kartę → nawigacja
- Usunięcie z ulubionych → optymistyczna aktualizacja

## 9. Warunki i walidacja

- Autoryzacja: przekierowanie na login jeśli niezalogowany
- Obsługa błędów API

## 10. Obsługa błędów

- Toast notifications
- Retry mechanism

## 11. Kroki implementacji

1. Utworzenie komponentu `FavoriteClubsList`
2. Utworzenie komponentu `FavoriteClubCard`
3. Utworzenie strony `favorites.astro`
4. Dodanie middleware do sprawdzania autentykacji
5. Testowanie

