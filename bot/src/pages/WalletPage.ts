import BasePage from './BasePage';
import { Locator, OperationResult } from '../types';
import logger from '../utils/logger';

/**
 * Page object for the Pi Wallet page
 */
export default class WalletPage extends BasePage {
  // Locators for wallet page elements
  private locators = {
    passphraseInput: {
      strategy: 'accessibility id',
      value: 'passphrase-input'
    } as Locator,
    unlockButton: {
      strategy: 'accessibility id',
      value: 'unlock-button'
    } as Locator,
    walletHeader: {
      strategy: 'xpath',
      value: "//android.widget.TextView[contains(@text, 'Wallet')]"
    } as Locator,
    balanceText: {
      strategy: 'accessibility id',
      value: 'balance-text'
    } as Locator,
    paySendButton: {
      strategy: 'accessibility id',
      value: 'pay-send-button'
    } as Locator,
    receiveButton: {
      strategy: 'accessibility id',
      value: 'receive-button'
    } as Locator,
    transactionHistoryList: {
      strategy: 'accessibility id',
      value: 'transaction-history-list'
    } as Locator
  };

  /**
   * Checks if the wallet page is displayed
   * @param timeout Timeout in milliseconds
   * @returns True if the wallet page is displayed
   */
  async isDisplayed(timeout?: number): Promise<boolean> {
    logger.info('Checking if wallet page is displayed');
    return await this.isElementDisplayed(this.locators.walletHeader, timeout);
  }

  /**
   * Checks if the wallet is locked (passphrase input is displayed)
   * @param timeout Timeout in milliseconds
   * @returns True if the wallet is locked
   */
  async isWalletLocked(timeout?: number): Promise<boolean> {
    logger.info('Checking if wallet is locked');
    return await this.isElementDisplayed(this.locators.passphraseInput, timeout);
  }

  /**
   * Checks if the wallet is unlocked (balance is displayed)
   * @param timeout Timeout in milliseconds
   * @returns True if the wallet is unlocked
   */
  async isWalletUnlocked(timeout?: number): Promise<boolean> {
    logger.info('Checking if wallet is unlocked');
    return await this.isElementDisplayed(this.locators.balanceText, timeout);
  }

  /**
   * Enters the passphrase and unlocks the wallet
   * @param passphrase The wallet passphrase
   * @returns Operation result
   */
  async unlockWallet(passphrase: string): Promise<OperationResult> {
    logger.info('Attempting to unlock wallet');
    
    // Check if wallet is already unlocked
    const isUnlocked = await this.isWalletUnlocked(5000);
    if (isUnlocked) {
      logger.info('Wallet is already unlocked');
      return {
        success: true,
        message: 'Wallet is already unlocked',
        timestamp: new Date()
      };
    }
    
    // Enter passphrase
    const passphraseResult = await this.typeText(this.locators.passphraseInput, passphrase);
    if (!passphraseResult.success) {
      return passphraseResult;
    }
    
    // Click unlock button
    const unlockResult = await this.click(this.locators.unlockButton);
    if (!unlockResult.success) {
      return unlockResult;
    }
    
    // Wait for wallet to unlock
    logger.info('Waiting for wallet to unlock');
    const waitResult = await this.waitForElementDisplayed(this.locators.balanceText);
    
    return waitResult;
  }

  /**
   * Clicks the Pay/Send button to initiate a transfer
   * @returns Operation result
   */
  async clickPaySend(): Promise<OperationResult> {
    logger.info('Clicking Pay/Send button');
    return await this.click(this.locators.paySendButton);
  }

  /**
   * Gets the current wallet balance
   * @returns The wallet balance as a string
   */
  async getBalance(): Promise<string> {
    logger.info('Getting wallet balance');
    return await this.getText(this.locators.balanceText);
  }
}
