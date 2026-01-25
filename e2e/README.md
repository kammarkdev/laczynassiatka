# E2E Testing with Playwright

This directory contains end-to-end tests for the LaczyNasSiatka application using Playwright.

## Setup

### Prerequisites

1. Install dependencies:
   ```bash
   npm install
   ```

2. Install Playwright browsers:
   ```bash
   npx playwright install
   ```

3. Configure test environment variables in `.env.test`:
   ```bash
   cp .env.example .env.test
   # Edit .env.test with your test configuration
   ```

## Running Tests

### Run all tests
```bash
npm run test:e2e
```

### Run tests in UI mode
```bash
npm run test:e2e:ui
```

### Run tests in headed mode (see browser)
```bash
npm run test:e2e:headed
```

### Run tests in debug mode
```bash
npm run test:e2e:debug
```

### Run specific test file
```bash
npx playwright test homepage.spec.ts
```

### Run tests in specific browser
```bash
npx playwright test --project=chromium
```

## Test Structure

```
e2e/
├── page-objects/     # Page Object Model classes
│   └── HomePage.ts   # Example Page Object
└── *.spec.ts         # Test files
```

## Writing Tests

### Guidelines

1. **Use Page Object Model**: Create page objects in `./page-objects` for maintainable tests
2. **Use data-testid attributes**: Add `data-testid` for resilient test selectors
3. **Follow AAA pattern**: Arrange, Act, Assert for test structure
4. **Use descriptive test names**: Clearly describe what is being tested
5. **Isolate tests**: Each test should be independent and not rely on others

### Example Test with Page Object

```typescript
import { test, expect } from '@playwright/test';
import { HomePage } from './page-objects/HomePage';

test.describe('Homepage', () => {
  test('should load successfully', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    
    const title = await homePage.getTitle();
    expect(title).toMatch(/LaczyNasSiatka/i);
  });
});
```

### Using data-testid

In your component:
```tsx
<button data-testid="submit-button">Submit</button>
```

In your test:
```typescript
await page.getByTestId('submit-button').click();
```

## Debugging

### View test report
```bash
npx playwright show-report
```

### Generate and view traces
Traces are automatically generated on first retry. To view:
```bash
npx playwright show-trace trace.zip
```

### Use Codegen for test recording
```bash
npx playwright codegen http://localhost:4321
```

## CI/CD

Tests are configured to:
- Run in headless mode
- Retry failed tests 2 times
- Run tests sequentially (not in parallel)
- Fail the build if `test.only` is found

## Configuration

See `playwright.config.ts` for full configuration details.

## Environment Variables

The following environment variables can be configured in `.env.test`:

- `BASE_URL`: Base URL for tests (default: http://localhost:4321)
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_KEY`: Supabase anon key
- `PUBLIC_SUPABASE_URL`: Public Supabase URL
- `PUBLIC_SUPABASE_KEY`: Public Supabase key
- `OPENROUTER_API_KEY`: OpenRouter API key for AI features
