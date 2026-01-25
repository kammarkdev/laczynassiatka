import { test, expect } from '@playwright/test';
import { HomePage } from './page-objects/HomePage';

test.describe('Homepage', () => {
  test('should load successfully', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    
    // Check if the page has loaded
    const title = await homePage.getTitle();
    expect(title).toMatch(/LaczyNasSiatka/i);
  });

  test('should display main navigation', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    
    // Check if navigation is visible
    const isNavVisible = await homePage.isNavigationVisible();
    expect(isNavVisible).toBe(true);
  });
});
