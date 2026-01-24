# Plan implementacji widoku Moje zgłoszenia

## 1. Przegląd

Widok moich zgłoszeń (`/my-submissions`) wyświetla listę własnych zgłoszeń użytkownika z możliwością śledzenia ich statusu (pending/accepted/rejected). Wymaga autentykacji.

**Mapowanie do historyjek użytkownika**: US-010 (rozszerzenie)

## 2. Routing widoku

- **Ścieżka**: `/my-submissions`
- **Plik**: `src/pages/my-submissions.astro`
- **Layout**: `MainLayout`
- **Prerender**: `false`
- **Auth**: Wymagana

## 3. Struktura komponentów

```
my-submissions.astro
├── MainLayout
└── MySubmissionsList (React component)
    ├── StatusFilter
    ├── SubmissionCard[]
    └── Pagination
```

## 4. Szczegóły komponentów

### MySubmissionsList

- **Opis**: Lista zgłoszeń użytkownika z filtrowaniem i paginacją.

- **Główne elementy**: 
  - `StatusFilter` (dropdown)
  - `SubmissionCard[]`
  - `Pagination`
  - Skeleton components

- **Obsługiwane interakcje**: 
  - Filtrowanie według statusu
  - Paginacja

- **Typy**: 
  - DTO: `ListMySubmissionsResponseDto`

### SubmissionCard

- **Opis**: Karta zgłoszenia z statusem i szczegółami.

- **Główne elementy**: 
  - Data utworzenia
  - Status (badge)
  - Data recenzji (jeśli zrecenzowane)
  - Przyczyna odrzucenia (jeśli rejected)
  - Podgląd JSON (rozwijana sekcja)

- **Obsługiwane interakcje**: 
  - Rozwinięcie podglądu JSON

## 5. Typy

- `ListMySubmissionsResponseDto`
- `MySubmissionSummaryDto`
- `SubmissionStatusEnum`

## 6. Zarządzanie stanem

- React Query: `useMySubmissions(status, page)`
- Stan lokalny: `statusFilter`, `currentPage`

## 7. Integracja API

- `GET /api/v1/me/submissions?status={filter}&page={page}&page_size={size}`

## 8. Interakcje użytkownika

- Filtrowanie → odświeżenie listy
- Paginacja → zmiana strony
- Rozwinięcie podglądu JSON

## 9. Warunki i walidacja

- Autoryzacja: przekierowanie na login
- Paginacja: synchronizacja z URL query params

## 10. Obsługa błędów

- Toast notifications
- Empty state gdy brak zgłoszeń

## 11. Kroki implementacji

1. Utworzenie komponentu `MySubmissionsList`
2. Utworzenie komponentu `SubmissionCard`
3. Utworzenie hooka `useMySubmissions`
4. Utworzenie strony `my-submissions.astro`
5. Dodanie filtrowania i paginacji
6. Testowanie

