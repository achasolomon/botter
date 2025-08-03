import BasePage from './BasePage';
import { Locator, OperationResult } from '../types';
import logger from '../utils/logger';

/**
 * Page object for the Pi Send/Payment page
 */
export default class SendPage extends BasePage {
  // Locators for send page elements
  private locators = {
    recipientAddressInput: {
      strategy: 'accessibility id',
      value: 'recipient-address-input'
    } as Locator,
    amountInput: {
      strategy: 'accessibility id',
      value: 'amount-input'
    } as Locator,
    sendConfirmButton: {
      strategy: 'accessibility id',
      value: 'send-confirm-button'
    } as Locator,
    sendHeader: {
      strategy: 'xpath',
      value: "//android.widget.TextView[contains(@text, 'Send Pi')]"
    } as Locator,
    confirmationDialog: {
      strategy: 'accessibility id',
      value: 'confirmation-dialog'
    } as Locator,
    confirmButton: {
      strategy: 'accessibility id',
      value: 'confirm-button'
    } as Locator,
    cancelButton: {
      strategy: 'accessibility id',
      value: 'cancel-button'
    } as Locator,
    transactionSuccessMessage: {
      strategy: 'xpath',
      value: "//android.widget.TextView[contains(@text, 'Transaction successful')]"
    } as Locator,
    transactionFailureMessage: {
      strategy: 'xpath',
      value: "//android.widget.TextView[contains(@text, 'Transaction failed')]"
    } as Locator,
    errorMessage: {
      strategy: 'accessibility id',
      value: 'error-message'
    } as Locator
  };

  /**
   * Checks if the send page is displayed
   * @param timeout Timeout in milliseconds
   * @returns True if the send page is displayed
   */
  async isDisplayed(timeout?: number): Promise<boolean> {
    logger.info('Checking if send page is displayed');
    return await this.isElementDisplayed(this.locators.sendHeader, timeout);
  }

  /**
   * Enters the recipient address
   * @param address The recipient's wallet address
   * @returns Operation result
   */
  async enterRecipientAddress(address: string): Promise<OperationResult> {
    logger.info('Entering recipient address');
    return await this.typeText(this.locators.recipientAddressInput, address);
  }

  /**
   * Enters the amount to send
   * @param amount The amount to send
   * @returns Operation result
   */
  async enterAmount(amount: number): Promise<OperationResult> {
    logger.info(`Entering amount: ${amount}`);
    return await this.typeText(this.locators.amountInput, amount.toString());
  }

  /**
   * Clicks the send/confirm button
   * @returns Operation result
   */
  async clickSendConfirm(): Promise<OperationResult> {
    logger.info('Clicking send/confirm button');
    return await this.click(this.locators.sendConfirmButton);
  }

  /**
   * Confirms the transaction in the confirmation dialog
   * @returns Operation result
   */
  async confirmTransaction(): Promise<OperationResult> {
    logger.info('Confirming transaction');
    
    // Wait for confirmation dialog
    const dialogResult = await this.waitForElementDisplayed(this.locators.confirmationDialog);
    if (!dialogResult.success) {
      return dialogResult;
    }
    
    // Click confirm button
    return await this.click(this.locators.confirmButton);
  }

  /**
   * Cancels the transaction in the confirmation dialog
   * @returns Operation result
   */
  async cancelTransaction(): Promise<OperationResult> {
    logger.info('Canceling transaction');
    return await this.click(this.locators.cancelButton);
  }

  /**
   * Checks if the transaction was successful
   * @param timeout Timeout in milliseconds
   * @returns True if the transaction was successful
   */
  async isTransactionSuccessful(timeout?: number): Promise<boolean> {
    logger.info('Checking if transaction was successful');
    return await this.isElementDisplayed(this.locators.transactionSuccessMessage, timeout);
  }

  /**
   * Checks if the transaction failed
   * @param timeout Timeout in milliseconds
   * @returns True if the transaction failed
   */
  async isTransactionFailed(timeout?: number): Promise<boolean> {
    logger.info('Checking if transaction failed');
    return await this.isElementDisplayed(this.locators.transactionFailureMessage, timeout) || 
           await this.isElementDisplayed(this.locators.errorMessage, timeout);
  }

  /**
   * Gets the error message if the transaction failed
   * @returns The error message or empty string if not found
   */
  async getErrorMessage(): Promise<string> {
    logger.info('Getting error message');
    const failureMessage = await this.getText(this.locators.transactionFailureMessage);
    if (failureMessage) {
      return failureMessage;
    }
    return await this.getText(this.locators.errorMessage);
  }

  /**
   * Completes the entire send process
   * @param address The recipient's wallet address
   * @param amount The amount to send
   * @returns Operation result
   */
  async completeSendProcess(address: string, amount: number): Promise<OperationResult> {
    logger.info(`Starting complete send process to ${address} for ${amount} Pi`);
    
    // Enter recipient address
    const addressResult = await this.enterRecipientAddress(address);
    if (!addressResult.success) {
      return addressResult;
    }
    
    // Enter amount
    const amountResult = await this.enterAmount(amount);
    if (!amountResult.success) {
      return amountResult;
    }
    
    // Click send/confirm button
    const sendResult = await this.clickSendConfirm();
    if (!sendResult.success) {
      return sendResult;
    }
    
    // Confirm transaction
    const confirmResult = await this.confirmTransaction();
    if (!confirmResult.success) {
      return confirmResult;
    }
    
    // Wait for result (success or failure)
    logger.info('Waiting for transaction result');
    
    // Wait up to 30 seconds for either success or failure
    for (let i = 0; i < 30; i++) {
      if (await this.isTransactionSuccessful(1000)) {
        return {
          success: true,
          message: 'Transaction completed successfully',
          timestamp: new Date()
        };
      }
      
      if (await this.isTransactionFailed(1000)) {
        const errorMessage = await this.getErrorMessage();
        return {
          success: false,
          message: `Transaction failed: ${errorMessage || 'Unknown error'}`,
          timestamp: new Date()
        };
      }
      
      // Wait 1 second before checking again
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // If we get here, we timed out waiting for a result
    return {
      success: false,
      message: 'Timed out waiting for transaction result',
      timestamp: new Date()
    };
  }
}
