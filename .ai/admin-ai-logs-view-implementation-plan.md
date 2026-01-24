# Plan implementacji widoku Panel admina - Logi AI

## 1. Przegląd

Widok logów AI (`/admin/ai-logs`) wyświetla logi działań AI z możliwością filtrowania i wyszukiwania dla monitorowania automatycznych aktualizacji składów. Wymaga uprawnień administratora.

**Mapowanie do historyjek użytkownika**: US-015

## 2. Routing widoku

- **Ścieżka**: `/admin/ai-logs`
- **Plik**: `src/pages/admin/ai-logs.astro`
- **Layout**: `AdminLayout`
- **Prerender**: `false`
- **Auth**: Wymagana + rola admin

## 3. Struktura komponentów

```
admin/ai-logs.astro
├── AdminLayout
│   └── AdminSidebar
└── AiLogsList (React component)
    ├── AiLogFilters
    ├── SearchInput
    ├── AiLogCard[]
    ├── Pagination
    └── ExportButton (opcjonalnie)
```

## 4. Szczegóły komponentów

### AiLogsList

- **Opis**: Lista logów AI z filtrowaniem i wyszukiwaniem.

- **Główne elementy**: 
  - `AiLogFilters` (typ działania, status wyniku, zakres dat)
  - `SearchInput` (wyszukiwanie po frazie)
  - `AiLogCard[]`
  - `Pagination`
  - `ExportButton` (opcjonalnie)

- **Obsługiwane interakcje**: 
  - Filtrowanie
  - Wyszukiwanie
  - Paginacja
  - Eksport logów

- **Typy**: 
  - DTO: `ListAiLogsResponseDto`

### AiLogFilters

- **Opis**: Filtry dla logów AI.

- **Główne elementy**: 
  - Dropdown `action_type` (search/update/analysis/error)
  - Dropdown `result_status` (success/failure/partial)
  - Date picker `from`
  - Date picker `to`

### AiLogCard

- **Opis**: Karta logu AI z szczegółami.

- **Główne elementy**: 
  - Data, źródło, typ działania
  - Status wyniku
  - Czas wykonania
  - `result_data` (JSON, rozwijany)

## 5. Typy

- `ListAiLogsResponseDto`
- `AiLogDto`
- `AiActionTypeEnum`
- `AiResultStatusEnum`

## 6. Zarządzanie stanem

- React Query: `useAiLogs(filters, page)`
- Stan lokalny: `filters`, `searchQuery`, `currentPage`

## 7. Integracja API

- `GET /api/v1/admin/ai/logs?action_type={type}&result_status={status}&from={timestamp}&to={timestamp}&page={page}`

## 8. Interakcje użytkownika

- Filtrowanie → odświeżenie listy
- Wyszukiwanie → real-time search
- Eksport → pobranie pliku tekstowego

## 9. Warunki i walidacja

- Autoryzacja: sprawdzenie `isAdmin()`
- Walidacja zakresu dat

## 10. Obsługa błędów

- 403 → przekierowanie
- Toast notifications

## 11. Kroki implementacji

1. Utworzenie komponentu `AiLogsList`
2. Utworzenie komponentu `AiLogFilters`
3. Utworzenie komponentu `AiLogCard`
4. Utworzenie hooka `useAiLogs`
5. Utworzenie strony `admin/ai-logs.astro`
6. Dodanie eksportu (opcjonalnie)
7. Testowanie

