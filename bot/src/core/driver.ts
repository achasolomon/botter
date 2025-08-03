import { remote } from 'webdriverio';
// Alternative import if the above doesn't work:
// const { remote } = require('webdriverio');
import config from '../config';
import logger from '../utils/logger';
import { takeScreenshot, createOperationResult } from '../utils/screenshot';
import { BotStatus, OperationResult, WalletCredentials, AppiumConfig } from '../types';

// Import page objects
import LoginPage from '../pages/LoginPage';
import FacebookLoginPage from '../pages/FacebookLoginPage';
import HomePage from '../pages/HomePage';
import WalletPage from '../pages/WalletPage';
import SendPage from '../pages/SendPage';

/**
 * Core driver class that manages the WebdriverIO session and provides
 * access to page objects and high-level operations
 */
export default class Driver {
  // Use WebdriverIO.Browser type directly
  private driver: WebdriverIO.Browser | null = null;
  private status: BotStatus = BotStatus.IDLE;
  private statusListeners: ((status: BotStatus) => void)[] = [];

  // Page objects
  private loginPage: LoginPage | null = null;
  private facebookLoginPage: FacebookLoginPage | null = null;
  private homePage: HomePage | null = null;
  private walletPage: WalletPage | null = null;
  private sendPage: SendPage | null = null;

  /**
   * Initializes the WebdriverIO driver with Appium
   * @returns Operation result
   */
  async initialize(): Promise<OperationResult> {
    try {
      this.setStatus(BotStatus.INITIALIZING);
      logger.info('Initializing WebdriverIO driver');

      // Define WebdriverIO options for remote connection
      // Cast to any to bypass strict typing issues with capabilities
      const wdioOptions: any = {
        hostname: config.appium.hostname,
        port: config.appium.port,
        path: config.appium.path,
        logLevel: config.appium.logLevel,
        capabilities: config.appium.capabilities,
      };

      // Create WebdriverIO instance
      logger.info('Creating WebdriverIO remote session with options:', wdioOptions);
      const browserInstance = await remote(wdioOptions);

      this.driver = browserInstance as unknown as WebdriverIO.Browser;

      // Check if driver was initialized successfully
      if (!this.driver) {
        throw new Error('WebdriverIO driver initialization failed, driver is null.');
      }

      // Set implicit wait timeout (now safe due to null check)
      await this.driver.setTimeout({ implicit: config.timeout.implicit });

      // Initialize page objects
      this.initializePageObjects();

      logger.info('WebdriverIO driver initialized successfully');
      // Pass the non-null driver to takeScreenshot
      await takeScreenshot(this.driver, 'driver_initialized');

      return createOperationResult(true, 'Driver initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize WebdriverIO driver', error as Error);
      // Ensure driver is null if initialization failed
      this.driver = null;
      return createOperationResult(
        false,
        `Failed to initialize driver: ${(error as Error).message}`,
        error as Error
      );
    }
  }

  /**
   * Initializes all page objects
   */
  private initializePageObjects(): void {
    // This check is crucial before using this.driver
    if (!this.driver) {
      throw new Error('Driver not initialized, cannot initialize page objects.');
    }

    this.loginPage = new LoginPage(this.driver);
    this.facebookLoginPage = new FacebookLoginPage(this.driver);
    this.homePage = new HomePage(this.driver);
    this.walletPage = new WalletPage(this.driver);
    this.sendPage = new SendPage(this.driver);

    logger.info('Page objects initialized');
  }

  /**
   * Performs the login flow
   * @returns Operation result
   */
  async login(): Promise<OperationResult> {
    try {
      this.setStatus(BotStatus.LOGGING_IN);
      logger.info('Starting login flow');

      // Ensure driver and required pages are initialized
      if (!this.driver || !this.loginPage || !this.facebookLoginPage || !this.homePage) {
         logger.error('Login failed: Driver or essential page objects not initialized.');
        return createOperationResult(false, 'Driver or essential page objects not initialized');
      }

      // Wait for login page to be displayed
      const loginPageResult = await this.loginPage.waitForDisplayed();
      if (!loginPageResult.success) {
        return loginPageResult;
      }

      // Click login with Facebook button
      const loginWithFacebookResult = await this.loginPage.loginWithFacebook();
      if (!loginWithFacebookResult.success) {
        return loginWithFacebookResult;
      }

      // Check if we're redirected to Facebook login page
      logger.info('Checking for Facebook login page');
      // Use non-null assertion as driver is checked above
      await this.driver!.pause(5000); // Wait for potential redirect

      // Check if "Continue as" button is displayed
      const isContinueAsDisplayed = await this.facebookLoginPage.isContinueAsButtonDisplayed(10000);
      
      if (isContinueAsDisplayed) {
        logger.info('Facebook "Continue as" button found, clicking it');
        const continueAsResult = await this.facebookLoginPage.clickContinueAs();
        if (!continueAsResult.success) {
          return continueAsResult;
        }
      } else {
        logger.info('Facebook "Continue as" button not found, assuming already logged in or different flow');
      }

      // Wait for home page to be displayed
      logger.info('Waiting for home page to be displayed');
      const homePageResult = await this.homePage.waitForDisplayed(30000);
      if (!homePageResult.success) {
        return homePageResult;
      }

      logger.info('Login flow completed successfully');
      // Use non-null assertion as driver is checked above
      await takeScreenshot(this.driver!, 'login_completed');

      return createOperationResult(true, 'Login completed successfully');
    } catch (error) {
      logger.error('Error during login flow', error as Error);
      if (this.driver) {
        await takeScreenshot(this.driver, 'login_error');
      }
      return createOperationResult(
        false,
        `Login flow failed: ${(error as Error).message}`,
        error as Error
      );
    }
  }

  /**
   * Navigates to the wallet page and unlocks it
   * @param passphrase The wallet passphrase
   * @returns Operation result
   */
  async navigateToWalletAndUnlock(passphrase: string): Promise<OperationResult> {
    try {
      this.setStatus(BotStatus.NAVIGATING);
      logger.info('Navigating to wallet and unlocking');

      // Ensure driver and required pages are initialized
      if (!this.driver || !this.homePage || !this.walletPage) {
        logger.error('Wallet navigation failed: Driver or essential page objects not initialized.');
        return createOperationResult(false, 'Driver or essential page objects not initialized');
      }

      // Check if we're on the home page
      const isHomeDisplayed = await this.homePage.isDisplayed(5000);
      if (!isHomeDisplayed) {
        logger.warn('Not on home page, attempting to navigate there first');
        // Additional navigation logic could be added here if needed
      }

      // Navigate to wallet
      const navigateResult = await this.homePage.navigateToWallet();
      if (!navigateResult.success) {
        return navigateResult;
      }

      // Wait for wallet page to be displayed
      const walletPageResult = await this.walletPage.waitForDisplayed(15000);
      if (!walletPageResult.success) {
        return walletPageResult;
      }

      this.setStatus(BotStatus.UNLOCKING_WALLET);

      // Unlock wallet
      const unlockResult = await this.walletPage.unlockWallet(passphrase);
      if (!unlockResult.success) {
        return unlockResult;
      }

      logger.info('Wallet unlocked successfully');
      // Use non-null assertion as driver is checked above
      await takeScreenshot(this.driver!, 'wallet_unlocked');

      return createOperationResult(true, 'Wallet navigated to and unlocked successfully');
    } catch (error) {
      logger.error('Error navigating to wallet and unlocking', error as Error);
      if (this.driver) {
        await takeScreenshot(this.driver, 'wallet_navigation_error');
      }
      return createOperationResult(
        false,
        `Wallet navigation and unlock failed: ${(error as Error).message}`,
        error as Error
      );
    }
  }

  /**
   * Performs the withdrawal process
   * @param credentials The wallet credentials (passphrase, recipient address, amount)
   * @returns Operation result
   */
  async performWithdrawal(credentials: WalletCredentials): Promise<OperationResult> {
    try {
      logger.info('Starting withdrawal process');

      // Ensure driver and required pages are initialized
      if (!this.driver || !this.walletPage || !this.sendPage) {
        logger.error('Withdrawal failed: Driver or essential page objects not initialized.');
        return createOperationResult(false, 'Driver or essential page objects not initialized');
      }

      // Navigate to wallet and unlock
      const walletResult = await this.navigateToWalletAndUnlock(credentials.passphrase);
      if (!walletResult.success) {
        return walletResult;
      }

      this.setStatus(BotStatus.WITHDRAWING);

      // Click Pay/Send button
      const paySendResult = await this.walletPage.clickPaySend();
      if (!paySendResult.success) {
        return paySendResult;
      }

      // Wait for send page to be displayed
      const sendPageResult = await this.sendPage.waitForDisplayed(15000);
      if (!sendPageResult.success) {
        return sendPageResult;
      }

      // Complete send process
      const sendResult = await this.sendPage.completeSendProcess(
        credentials.recipientAddress,
        credentials.amount
      );

      if (sendResult.success) {
        this.setStatus(BotStatus.COMPLETED);
        logger.info('Withdrawal completed successfully');
      } else {
        this.setStatus(BotStatus.ERROR);
        logger.error(`Withdrawal failed: ${sendResult.message}`);
      }

      // Use non-null assertion as driver is checked above
      await takeScreenshot(this.driver!, sendResult.success ? 'withdrawal_success' : 'withdrawal_failed');

      return sendResult;
    } catch (error) {
      this.setStatus(BotStatus.ERROR);
      logger.error('Error during withdrawal process', error as Error);
      if (this.driver) {
        await takeScreenshot(this.driver, 'withdrawal_error');
      }
      return createOperationResult(
        false,
        `Withdrawal process failed: ${(error as Error).message}`,
        error as Error
      );
    }
  }

  /**
   * Executes the complete withdrawal flow from login to completion
   * @param credentials The wallet credentials (passphrase, recipient address, amount)
   * @returns Operation result
   */
  async executeWithdrawalFlow(credentials: WalletCredentials): Promise<OperationResult> {
    let flowResult: OperationResult;
    try {
      logger.info('Starting complete withdrawal flow');

      // Initialize driver if not already initialized
      if (!this.driver) {
        const initResult = await this.initialize();
        if (!initResult.success) {
          return initResult; // Return early if initialization fails
        }
        // Check again if driver is null after initialize, though it shouldn't be if success is true
        if (!this.driver) {
           logger.error('Driver is null even after successful initialization.');
           return createOperationResult(false, 'Driver initialization inconsistency.');
        }
      }

      // Login
      const loginResult = await this.login();
      if (!loginResult.success) {
        flowResult = loginResult;
        return flowResult; // Return early if login fails
      }

      // Perform withdrawal
      const withdrawalResult = await this.performWithdrawal(credentials);
      flowResult = withdrawalResult;
      return flowResult;

    } catch (error) {
      this.setStatus(BotStatus.ERROR);
      logger.error('Error during complete withdrawal flow', error as Error);
      flowResult = createOperationResult(
        false,
        `Complete withdrawal flow failed: ${(error as Error).message}`,
        error as Error
      );
      return flowResult;
    } finally {
      // Ensure we close the session regardless of outcome
      await this.close();
    }
  }

  /**
   * Closes the WebdriverIO session
   */
  async close(): Promise<void> {
    try {
      if (this.driver) {
        logger.info('Closing WebdriverIO session');
        await this.driver.deleteSession();
        this.driver = null;
        this.setStatus(BotStatus.IDLE);
        logger.info('WebdriverIO session closed');
      }
    } catch (error) {
      logger.error('Error closing WebdriverIO session', error as Error);
      // Ensure driver is null even if closing fails
      this.driver = null;
    }
  }

  /**
   * Sets the current bot status and notifies listeners
   * @param status The new status
   */
  private setStatus(status: BotStatus): void {
    this.status = status;
    logger.info(`Bot status changed to: ${status}`);
    
    // Notify all status listeners
    this.statusListeners.forEach(listener => listener(status));
  }

  /**
   * Gets the current bot status
   * @returns The current status
   */
  getStatus(): BotStatus {
    return this.status;
  }

  /**
   * Adds a status change listener
   * @param listener The listener function
   */
  addStatusListener(listener: (status: BotStatus) => void): void {
    this.statusListeners.push(listener);
  }

  /**
   * Removes a status change listener
   * @param listener The listener function to remove
   */
  removeStatusListener(listener: (status: BotStatus) => void): void {
    this.statusListeners = this.statusListeners.filter(l => l !== listener);
  }
}