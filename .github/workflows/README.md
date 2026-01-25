# GitHub Actions Workflows

## Pull Request CI (`pull-request.yml`)

Automatyczny workflow CI/CD uruchamiany przy każdym Pull Requestcie do brancha `master`.

### Struktura workflow

Workflow składa się z 4 jobów uruchamianych sekwencyjnie i równolegle:

```
lint (rozpoczyna się pierwszy)
  ├── unit-test (uruchamia się po lint)
  └── e2e-test (uruchamia się po lint)
        └── status-comment (uruchamia się po wszystkich)
```

### Joby

#### 1. `lint` - Lintowanie kodu
- Sprawdza kod pod kątem błędów stylistycznych i potencjalnych problemów
- Używa ESLint zgodnie z konfiguracją projektu
- **Komenda**: `npm run lint`

#### 2. `unit-test` - Testy jednostkowe
- Uruchamia się równolegle z `e2e-test` po zakończeniu `lint`
- Zbiera coverage testów jednostkowych
- Uploaduje raport coverage jako artefakt (dostępny przez 30 dni)
- **Komenda**: `npm run test:coverage`
- **Artefakty**: `unit-test-coverage/`

#### 3. `e2e-test` - Testy E2E
- Uruchamia się równolegle z `unit-test` po zakończeniu `lint`
- Używa środowiska `integration` z sekretami GitHub
- Instaluje przeglądarki Playwright zgodnie z `playwright.config.ts` (tylko Chromium)
- Uploaduje raporty Playwright jako artefakt (dostępny przez 30 dni)
- **Komenda**: `npm run test:e2e`
- **Artefakty**: `playwright-report/`

##### Wymagane sekrety dla środowiska `integration`:
- `SUPABASE_URL`
- `SUPABASE_KEY`
- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_KEY`
- `OPENROUTER_API_KEY`

#### 4. `status-comment` - Komentarz statusu
- Uruchamia się tylko gdy wszystkie poprzednie joby zostały zakończone (niezależnie od wyniku)
- Tworzy komentarz w PR z podsumowaniem statusu wszystkich jobów
- Wymaga uprawnień `pull-requests: write`
- Zawiera:
  - Ogólny status (✅ sukces / ❌ błąd)
  - Szczegółowe wyniki każdego joba
  - Link do workflow run

### Konfiguracja projektu

Workflow wykorzystuje:
- Node.js w wersji określonej w `.nvmrc`
- `npm ci` do instalacji zależności (deterministyczna instalacja z `package-lock.json`)
- Cache npm dla szybszego działania

### Wersje używanych akcji

- `actions/checkout@v4`
- `actions/setup-node@v4`
- `actions/upload-artifact@v4`
- `actions/github-script@v7`

### Uruchamianie lokalne

Aby uruchomić te same sprawdzenia lokalnie:

```bash
# Lintowanie
npm run lint

# Testy jednostkowe z coverage
npm run test:coverage

# Testy E2E
npm run test:e2e
```

### Rozwiązywanie problemów

#### E2E testy nie przechodzą w CI
1. Sprawdź czy sekrety są poprawnie skonfigurowane w środowisku `integration`
2. Zweryfikuj czy `BASE_URL` jest poprawny
3. Sprawdź logi Playwright w artefaktach workflow

#### Brak artefaktów
- Artefakty są uploadowane nawet jeśli testy nie przejdą (`if: always()`)
- Są dostępne przez 30 dni od uruchomienia workflow
- Można je pobrać z zakładki "Summary" w workflow run

#### Status comment nie pojawia się
- Sprawdź czy workflow ma uprawnienia `pull-requests: write`
- Zweryfikuj czy token GitHub ma odpowiednie uprawnienia w ustawieniach repozytorium
