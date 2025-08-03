import BasePage from './BasePage';
import { Locator, OperationResult } from '../types';
import logger from '../utils/logger';

/**
 * Page object for the Facebook login page that appears during Pi Browser authentication
 */
export default class FacebookLoginPage extends BasePage {
  // Locators for Facebook login page elements
  private locators = {
    continueAsButton: {
      strategy: 'xpath',
      value: "//android.widget.Button[contains(@text, 'Continue as')]"
    } as Locator,
    emailInput: {
      strategy: 'xpath',
      value: "//android.widget.EditText[@resource-id='m_login_email']"
    } as Locator,
    passwordInput: {
      strategy: 'xpath',
      value: "//android.widget.EditText[@resource-id='m_login_password']"
    } as Locator,
    loginButton: {
      strategy: 'xpath',
      value: "//android.widget.Button[@resource-id='login_button']"
    } as Locator,
    facebookHeader: {
      strategy: 'xpath',
      value: "//android.widget.TextView[contains(@text, 'Facebook')]"
    } as Locator
  };

  /**
   * Checks if the Facebook login page is displayed
   * @param timeout Timeout in milliseconds
   * @returns True if the Facebook login page is displayed
   */
  async isDisplayed(timeout?: number): Promise<boolean> {
    logger.info('Checking if Facebook login page is displayed');
    return await this.isElementDisplayed(this.locators.facebookHeader, timeout);
  }

  /**
   * Checks if the "Continue as" button is displayed
   * @param timeout Timeout in milliseconds
   * @returns True if the "Continue as" button is displayed
   */
  async isContinueAsButtonDisplayed(timeout?: number): Promise<boolean> {
    logger.info('Checking if "Continue as" button is displayed');
    return await this.isElementDisplayed(this.locators.continueAsButton, timeout);
  }

  /**
   * Clicks the "Continue as" button
   * @returns Operation result
   */
  async clickContinueAs(): Promise<OperationResult> {
    logger.info('Clicking "Continue as" button');
    return await this.click(this.locators.continueAsButton);
  }

  /**
   * Logs in with email and password
   * @param email Facebook email
   * @param password Facebook password
   * @returns Operation result
   */
  async login(email: string, password: string): Promise<OperationResult> {
    logger.info('Attempting to login to Facebook with email and password');
    
    // Enter email
    const emailResult = await this.typeText(this.locators.emailInput, email);
    if (!emailResult.success) {
      return emailResult;
    }
    
    // Enter password
    const passwordResult = await this.typeText(this.locators.passwordInput, password);
    if (!passwordResult.success) {
      return passwordResult;
    }
    
    // Click login button
    return await this.click(this.locators.loginButton);
  }
}
