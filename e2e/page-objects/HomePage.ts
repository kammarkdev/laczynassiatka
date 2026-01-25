import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the Homepage
 */
export class HomePage {
  readonly page: Page;
  readonly navigation: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navigation = page.locator('nav');
  }

  /**
   * Navigate to the homepage
   */
  async goto() {
    await this.page.goto('/');
  }

  /**
   * Get the page title
   */
  async getTitle() {
    return await this.page.title();
  }

  /**
   * Check if navigation is visible
   */
  async isNavigationVisible() {
    return await this.navigation.isVisible();
  }
}
