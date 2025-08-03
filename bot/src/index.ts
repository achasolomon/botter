import Driver from './core/driver';
import logger from './utils/logger';
import { BotStatus, OperationResult, WalletCredentials } from './types';
import { EventEmitter } from 'events';

/**
 * Main bot class that provides a high-level API for the Pi Network withdrawal bot
 */
export class PiNetworkBot {
  private driver: Driver;
  private events: EventEmitter;

  constructor() {
    this.driver = new Driver();
    this.events = new EventEmitter();
    
    // Forward status changes to event emitter
    this.driver.addStatusListener((status) => {
      this.events.emit('statusChange', status);
    });
  }

  /**
   * Initializes the bot
   * @returns Operation result
   */
  async initialize(): Promise<OperationResult> {
    logger.info('Initializing Pi Network Bot');
    return await this.driver.initialize();
  }

  /**
   * Executes the complete withdrawal flow
   * @param credentials The wallet credentials
   * @returns Operation result
   */
  async executeWithdrawal(credentials: WalletCredentials): Promise<OperationResult> {
    logger.info(`Executing withdrawal to ${credentials.recipientAddress} for ${credentials.amount} Pi`);
    return await this.driver.executeWithdrawalFlow(credentials);
  }

  /**
   * Gets the current bot status
   * @returns The current status
   */
  getStatus(): BotStatus {
    return this.driver.getStatus();
  }

  /**
   * Registers an event listener
   * @param event The event name
   * @param listener The listener function
   */
  on(event: string, listener: (...args: any[]) => void): void {
    this.events.on(event, listener);
  }

  /**
   * Removes an event listener
   * @param event The event name
   * @param listener The listener function
   */
  off(event: string, listener: (...args: any[]) => void): void {
    this.events.off(event, listener);
  }

  /**
   * Closes the bot and releases resources
   */
  async close(): Promise<void> {
    logger.info('Closing Pi Network Bot');
    await this.driver.close();
  }
}

// Export singleton instance
export default new PiNetworkBot();
