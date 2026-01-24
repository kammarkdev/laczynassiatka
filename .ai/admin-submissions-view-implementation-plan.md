# Plan implementacji widoku Panel admina - Zgłoszenia

## 1. Przegląd

Widok panelu administracyjnego dla zgłoszeń (`/admin/submissions`) wyświetla listę wszystkich zgłoszeń użytkowników z możliwością akceptacji/odrzucenia przez administratora. Wymaga uprawnień administratora.

**Mapowanie do historyjek użytkownika**: US-013, US-014

## 2. Routing widoku

- **Ścieżka**: `/admin/submissions`
- **Plik**: `src/pages/admin/submissions.astro`
- **Layout**: `AdminLayout` (z sidebar)
- **Prerender**: `false`
- **Auth**: Wymagana + rola admin

## 3. Struktura komponentów

```
admin/submissions.astro
├── AdminLayout
│   └── AdminSidebar
└── AdminSubmissionsList (React component)
    ├── StatusFilter
    ├── SubmissionReviewCard[]
    ├── Pagination
    └── ConfirmDialog
```

## 4. Szczegóły komponentów

### AdminSubmissionsList

- **Opis**: Lista zgłoszeń dla admina z pełnymi danymi.

- **Główne elementy**: 
  - `StatusFilter`
  - `SubmissionReviewCard[]` z przyciskami akceptacji/odrzucenia
  - `Pagination`
  - Sortowanie według daty (najnowsze pierwsze)

- **Obsługiwane interakcje**: 
  - Filtrowanie
  - Akceptacja/odrzucenie zgłoszeń
  - Paginacja

- **Typy**: 
  - DTO: `ListAdminSubmissionsResponseDto`

### SubmissionReviewCard

- **Opis**: Karta zgłoszenia z przyciskami akceptacji/odrzucenia.

- **Główne elementy**: 
  - Autor, data zgłoszenia
  - Podgląd `submission_data` (JSON)
  - Status
  - Przyciski "Akceptuj" / "Odrzuć"
  - Pole komentarza przy odrzuceniu (opcjonalne)
  - `ConfirmDialog` przed akcją

- **Obsługiwane interakcje**: 
  - Kliknięcie "Akceptuj" → akceptacja zgłoszenia
  - Kliknięcie "Odrzuć" → dialog z komentarzem → odrzucenie

- **Typy**: 
  - Props: `{ submission: AdminSubmissionDto }`

## 5. Typy

- `ListAdminSubmissionsResponseDto`
- `AdminSubmissionDto`
- `ReviewSubmissionCommand`
- `ReviewSubmissionResponseDto`

## 6. Zarządzanie stanem

- React Query: `useAdminSubmissions(status, page)`
- Mutation: `useReviewSubmission()`

## 7. Integracja API

- `GET /api/v1/admin/submissions?status={filter}&page={page}`
- `PATCH /api/v1/admin/submissions/{submission_id}`

## 8. Interakcje użytkownika

- Akceptacja → dialog potwierdzenia → wywołanie API
- Odrzucenie → dialog z komentarzem → wywołanie API
- Filtrowanie i paginacja

## 9. Warunki i walidacja

- Autoryzacja: sprawdzenie `isAdmin()` → 403 jeśli nie
- Walidacja: status musi być `pending` przed zmianą

## 10. Obsługa błędów

- 403 → przekierowanie na stronę główną
- Toast notifications
- Rollback w przypadku błędu

## 11. Kroki implementacji

1. Utworzenie layoutu `AdminLayout` z sidebar
2. Utworzenie komponentu `AdminSubmissionsList`
3. Utworzenie komponentu `SubmissionReviewCard`
4. Utworzenie hooków `useAdminSubmissions`, `useReviewSubmission`
5. Utworzenie strony `admin/submissions.astro`
6. Dodanie middleware do sprawdzania uprawnień admin
7. Testowanie

