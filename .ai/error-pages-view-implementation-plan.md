# Plan implementacji widoków stron błędów

## 1. Przegląd

Widoki stron błędów (`/404`, `/500`) wyświetlają przyjazne komunikaty błędów dla użytkowników. Strona 404 dla nieistniejących stron, strona 500 dla błędów serwera.

**Mapowanie do historyjek użytkownika**: US-017, US-018

## 2. Routing widoków

- **Ścieżka 404**: `/404`
- **Plik 404**: `src/pages/404.astro`
- **Ścieżka 500**: `/500`
- **Plik 500**: `src/pages/500.astro`
- **Layout**: `MainLayout`
- **Prerender**: `true`

## 3. Struktura komponentów

```
404.astro / 500.astro
├── MainLayout
│   ├── Header
│   └── Footer
└── Error404 / Error500 (React component)
    ├── Icon
    ├── Title
    ├── Description
    └── Link (back to home)
```

## 4. Szczegóły komponentów

### Error404

- **Opis**: Komponent strony błędu 404.

- **Główne elementy**: 
  - Ikona (Lucide: FileQuestion)
  - Tytuł: "Strona nie została znaleziona"
  - Opis: "Strona, której szukasz, nie istnieje."
  - Link do strony głównej
  - Sugestie (opcjonalnie)

- **Obsługiwane interakcje**: 
  - Kliknięcie w link → nawigacja do `/`

### Error500

- **Opis**: Komponent strony błędu 500.

- **Główne elementy**: 
  - Ikona (Lucide: AlertCircle)
  - Tytuł: "Błąd serwera"
  - Opis: "Wystąpił błąd po stronie serwera. Spróbuj ponownie za chwilę."
  - Link do strony głównej
  - Przycisk "Odśwież stronę"

- **Obsługiwane interakcje**: 
  - Kliknięcie w link → nawigacja do `/`
  - Kliknięcie w przycisk → `window.location.reload()`

## 5. Typy

Brak specjalnych typów (proste komponenty prezentacyjne).

## 6. Zarządzanie stanem

Brak (statyczne komponenty).

## 7. Integracja API

Brak.

## 8. Interakcje użytkownika

- Link do strony głównej
- Przycisk odświeżenia (500)

## 9. Warunki i walidacja

Brak.

## 10. Obsługa błędów

Brak (same są stronami błędów).

## 11. Kroki implementacji

1. Utworzenie komponentu `Error404`
2. Utworzenie komponentu `Error500`
3. Utworzenie strony `404.astro`
4. Utworzenie strony `500.astro`
5. Konfiguracja Astro do obsługi błędów
6. Testowanie

