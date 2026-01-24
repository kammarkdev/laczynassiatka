# Plan implementacji widoku Zgłaszanie składu

## 1. Przegląd

Widok formularza zgłaszania składu (`/submit-roster`) umożliwia zalogowanym użytkownikom zgłaszanie brakujących składów w formacie JSON. Zawiera walidację JSON, formatowanie i sprawdzanie limitu zgłoszeń (10/dzień/użytkownik).

**Mapowanie do historyjek użytkownika**: US-010

## 2. Routing widoku

- **Ścieżka**: `/submit-roster`
- **Plik**: `src/pages/submit-roster.astro`
- **Layout**: `MainLayout`
- **Prerender**: `false`
- **Auth**: Wymagana

## 3. Struktura komponentów

```
submit-roster.astro
├── MainLayout
└── SubmissionForm (React component)
    ├── JSONTextarea (React component)
    ├── FormatJSONButton
    ├── SubmissionHelp
    └── Button (submit)
```

## 4. Szczegóły komponentów

### SubmissionForm

- **Opis**: Formularz zgłaszania składu z walidacją JSON.

- **Główne elementy**: 
  - `JSONTextarea` z walidacją
  - Przycisk formatowania JSON
  - `SubmissionHelp` z przykładem formatu
  - Informacja o limicie zgłoszeń
  - Przycisk submit
  - Wyświetlanie błędów walidacji

- **Obsługiwane interakcje**: 
  - Submit → wysłanie zgłoszenia
  - Real-time validation JSON
  - Formatowanie JSON

- **Obsługiwana walidacja**: 
  - JSON: poprawna składnia
  - Schema: zgodność z `MissingRosterSubmissionData`
  - Limit: sprawdzenie limitu 10/dzień

- **Typy**: 
  - Request: `CreateSubmissionCommand`
  - Response: `CreateSubmissionResponseDto`

### JSONTextarea

- **Opis**: Textarea z walidacją JSON i podświetlaniem składni (opcjonalnie).

- **Główne elementy**: 
  - Shadcn/ui `Textarea`
  - Real-time validation
  - Podświetlanie błędów składni
  - Monospace font

- **Obsługiwane interakcje**: 
  - Wpisywanie → walidacja w czasie rzeczywistym
  - Wyświetlanie błędów składni

### SubmissionHelp

- **Opis**: Sekcja pomocy z przykładem formatu JSON.

- **Główne elementy**: 
  - Przykład poprawnego JSON
  - Opis wymaganych pól
  - Link do dokumentacji (opcjonalnie)

## 5. Typy

- `CreateSubmissionCommand`
- `MissingRosterSubmissionData`
- `CreateSubmissionResponseDto`

## 6. Zarządzanie stanem

- React Hook Form (opcjonalnie) lub stan lokalny
- React Query mutation: `useCreateSubmission()`

## 7. Integracja API

- `POST /api/v1/submissions`
- Walidacja: limit 10/dzień (429 jeśli przekroczony)

## 8. Interakcje użytkownika

- Wpisywanie JSON → walidacja
- Formatowanie JSON → automatyczne formatowanie
- Submit → wysłanie → komunikat sukcesu

## 9. Warunki i walidacja

- JSON: poprawna składnia
- Schema: zgodność z DTO
- Limit: 10 zgłoszeń/dzień

## 10. Obsługa błędów

- Błędy składni JSON → podświetlenie
- Błędy walidacji schema → komunikaty
- 429 (limit) → komunikat o limicie
- Toast notifications

## 11. Kroki implementacji

1. Utworzenie komponentu `SubmissionForm`
2. Utworzenie komponentu `JSONTextarea`
3. Utworzenie komponentu `SubmissionHelp`
4. Utworzenie hooka `useCreateSubmission`
5. Utworzenie strony `submit-roster.astro`
6. Dodanie walidacji JSON i schema
7. Testowanie

