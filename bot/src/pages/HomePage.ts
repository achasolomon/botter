import BasePage from './BasePage';
import { Locator, OperationResult } from '../types';
import logger from '../utils/logger';

/**
 * Page object for the Pi Browser home page
 */
export default class HomePage extends BasePage {
  // Locators for home page elements
  private locators = {
    walletMenuItem: {
      strategy: 'xpath',
      value: "//android.widget.TextView[@text='Wallet']"
    } as Locator,
    homeHeader: {
      strategy: 'xpath',
      value: "//android.widget.TextView[contains(@text, 'Home')]"
    } as Locator,
    profileIcon: {
      strategy: 'accessibility id',
      value: "profile-icon"
    } as Locator,
    mainContent: {
      strategy: 'xpath',
      value: "//android.view.View[@resource-id='main-content']"
    } as Locator
  };

  /**
   * Checks if the home page is displayed
   * @param timeout Timeout in milliseconds
   * @returns True if the home page is displayed
   */
  async isDisplayed(timeout?: number): Promise<boolean> {
    logger.info('Checking if home page is displayed');
    const mainContentDisplayed = await this.isElementDisplayed(this.locators.mainContent, timeout);
    const headerDisplayed = await this.isElementDisplayed(this.locators.homeHeader, timeout);
    return mainContentDisplayed || headerDisplayed;
  }

  /**
   * Navigates to the wallet page
   * @returns Operation result
   */
  async navigateToWallet(): Promise<OperationResult> {
    logger.info('Navigating to wallet page');
    return await this.click(this.locators.walletMenuItem);
  }

  /**
   * Checks if the wallet menu item is displayed
   * @param timeout Timeout in milliseconds
   * @returns True if the wallet menu item is displayed
   */
  async isWalletMenuItemDisplayed(timeout?: number): Promise<boolean> {
    logger.info('Checking if wallet menu item is displayed');
    return await this.isElementDisplayed(this.locators.walletMenuItem, timeout);
  }

  /**
   * Waits for the home page to fully load
   * @param timeout Timeout in milliseconds
   * @returns Operation result
   */
  async waitForHomePageLoaded(timeout?: number): Promise<OperationResult> {
    logger.info('Waiting for home page to fully load');
    return await this.waitForElementDisplayed(this.locators.mainContent, timeout);
  }
}
