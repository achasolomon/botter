import BasePage from './BasePage';
import { Locator, OperationResult } from '../types';
import logger from '../utils/logger';

/**
 * Page object for the Pi Browser login page
 */
export default class LoginPage extends BasePage {
  // Locators for login page elements
  private locators = {
    loginWithFacebookButton: {
      strategy: 'accessibility id',
      value: 'continue-with-facebook-button'
    } as Locator,
    loginWithEmailButton: {
      strategy: 'accessibility id',
      value: 'continue-with-facebook-button'
    } as Locator,
    welcomeText: {
      strategy: 'xpath',
      value: "//android.widget.TextView[contains(@text, 'Welcome to Pi')]"
    } as Locator
  };

  /**
   * Checks if the login page is displayed
   * @param timeout Timeout in milliseconds
   * @returns True if the login page is displayed
   */
  async isDisplayed(timeout?: number): Promise<boolean> {
    logger.info('Checking if login page is displayed');
    return await this.isElementDisplayed(this.locators.welcomeText, timeout);
  }

  /**
   * Clicks the "Login with Facebook" button
   * @returns Operation result
   */
  async loginWithFacebook(): Promise<OperationResult> {
    logger.info('Attempting to login with Facebook');
    return await this.click(this.locators.loginWithFacebookButton);
  }

  /**
   * Clicks the "Login with Email" button
   * @returns Operation result
   */
  async loginWithEmail(): Promise<OperationResult> {
    logger.info('Attempting to login with Email');
    return await this.click(this.locators.loginWithEmailButton);
  }
}
