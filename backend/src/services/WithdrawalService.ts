import { WithdrawalAttemptCreationAttributes, WithdrawalStatus } from '../types';
import { WithdrawalRepository, WalletRepository } from '../repositories';
import eventSystem from '../events/eventSystem';
import { EventType } from '../types';
import { spawn } from 'child_process';
import path from 'path';
import config from '../config';
import fs from 'fs';
import crypto from 'crypto';

/**
 * Service class for withdrawal-related operations
 */
class WithdrawalService {
  /**
   * Get withdrawal attempt by ID
   * @param id Withdrawal attempt ID
   * @returns Withdrawal attempt with related data
   */
  async getWithdrawalById(id: number): Promise<any> {
    try {
      const withdrawal = await WithdrawalRepository.findById(id);
      if (!withdrawal) {
        throw new Error('Withdrawal attempt not found');
      }
      
      return withdrawal;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get withdrawal attempts by wallet ID
   * @param walletId Wallet ID
   * @param options Search options
   * @returns List of withdrawal attempts with related data
   */
  async getWithdrawalsByWalletId(
    walletId: number,
    options: {
      status?: WithdrawalStatus;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ withdrawals: any[]; total: number }> {
    try {
      return await WithdrawalRepository.findByWalletId(walletId, options);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all withdrawal attempts with optional filtering and pagination
   * @param options Search options
   * @returns List of withdrawal attempts with related data
   */
  async getAllWithdrawals(options: {
    status?: WithdrawalStatus;
    userId?: number;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  } = {}): Promise<{ withdrawals: any[]; total: number }> {
    try {
      return await WithdrawalRepository.findAll(options);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Schedule a new withdrawal attempt
   * @param withdrawalData Withdrawal attempt creation data
   * @returns Created withdrawal attempt
   */
  async scheduleWithdrawal(withdrawalData: WithdrawalAttemptCreationAttributes): Promise<any> {
    try {
      // Validate wallet exists
      const wallet = await WalletRepository.findById(withdrawalData.walletId);
      if (!wallet) {
        throw new Error('Wallet not found');
      }
      
      // Validate recipient address exists
      const recipientAddress = await WalletRepository.getDefaultRecipientAddress(withdrawalData.walletId);
      if (!recipientAddress && !withdrawalData.recipientAddressId) {
        throw new Error('No recipient address specified or set as default');
      }
      
      // Use default recipient address if not specified
      if (!withdrawalData.recipientAddressId && recipientAddress) {
        withdrawalData.recipientAddressId = recipientAddress.id;
      }
      
      // Create withdrawal
      const withdrawal = await WithdrawalRepository.create({
        ...withdrawalData,
      });
      // Optionally update status to SCHEDULED if needed
      await WithdrawalRepository.updateStatus(
        withdrawal.id,
        WithdrawalStatus.SCHEDULED,
        'Withdrawal scheduled'
      );
      
      // Publish event
      eventSystem.publish(EventType.WITHDRAWAL_SCHEDULED, { 
        withdrawalId: withdrawal.id,
        walletId: withdrawal.walletId,
        scheduledTime: withdrawal.scheduledTime
      });
      
      return withdrawal;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Trigger an immediate withdrawal
   * @param walletId Wallet ID
   * @param recipientAddressId Recipient address ID
   * @param amount Amount to withdraw
   * @returns Created and triggered withdrawal attempt
   */
  async triggerWithdrawal(
    walletId: number,
    recipientAddressId: number,
    amount: number
  ): Promise<any> {
    try {
      // Validate wallet exists
      const wallet = await WalletRepository.findById(walletId);
      if (!wallet) {
        throw new Error('Wallet not found');
      }
      
      // Create withdrawal
      const withdrawal = await WithdrawalRepository.create({
        walletId,
        recipientAddressId,
        amount,
      });
      // Set status to PENDING after creation
      await WithdrawalRepository.updateStatus(
        withdrawal.id,
        WithdrawalStatus.PENDING,
        'Withdrawal triggered'
      );
      
      // Start withdrawal process
      this.startWithdrawalProcess(withdrawal.id);
      
      return withdrawal;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Start the withdrawal process for a specific withdrawal attempt
   * @param withdrawalId Withdrawal attempt ID
   */
  async startWithdrawalProcess(withdrawalId: number): Promise<void> {
    try {
      // Get withdrawal attempt
      const withdrawal = await WithdrawalRepository.findById(withdrawalId);
      if (!withdrawal) {
        throw new Error('Withdrawal attempt not found');
      }
      
      // Check if withdrawal can be started
      if (
        withdrawal.status !== WithdrawalStatus.PENDING &&
        withdrawal.status !== WithdrawalStatus.SCHEDULED
      ) {
        throw new Error(`Cannot start withdrawal in ${withdrawal.status} status`);
      }
      
      // Update status to IN_PROGRESS
      await WithdrawalRepository.updateStatus(
        withdrawalId,
        WithdrawalStatus.IN_PROGRESS,
        'Withdrawal process started'
      );
      
      // Publish event
      eventSystem.publish(EventType.WITHDRAWAL_STARTED, { withdrawalId });
      
      // Get wallet and recipient address
      const wallet = await WalletRepository.findById(withdrawal.walletId);
      if (!wallet) {
        throw new Error('Wallet not found');
      }
      
      const recipientAddress = await WalletRepository.getDefaultRecipientAddress(withdrawal.walletId);
      if (!recipientAddress) {
        throw new Error('No recipient address found');
      }
      // Decrypt wallet passphrase
      const passphrase = decryptWalletPassphrase(wallet.encryptedPassphrase, wallet.passphraseIv);
      
      // Prepare bot execution
      this.executeBotProcess(
        withdrawalId,
        passphrase,
        recipientAddress.address,
        withdrawal.amount
      );
    } catch (error) {
      // Update withdrawal status to FAILED
      await WithdrawalRepository.updateStatus(
        withdrawalId,
        WithdrawalStatus.FAILED,
        `Failed to start withdrawal process: ${(error as Error).message}`
      );
      
      // Publish event
      eventSystem.publish(EventType.WITHDRAWAL_FAILED, { 
        withdrawalId,
        error: (error as Error).message
      });
      
      throw error;
    }
  }

  /**
   * Execute the bot process for a withdrawal
   * @param withdrawalId Withdrawal attempt ID
   * @param passphrase Wallet passphrase
   * @param recipientAddress Recipient address
   * @param amount Amount to withdraw
   */
  private async executeBotProcess(
    withdrawalId: number,
    passphrase: string,
    recipientAddress: string,
    amount: number
  ): Promise<void> {
    try {
      // Ensure bot script exists
      const botScriptPath = config.bot.scriptPath;
      if (!fs.existsSync(botScriptPath)) {
        throw new Error(`Bot script not found at ${botScriptPath}`);
      }
      
      // Create a temporary file with credentials
      const tempCredentialsFile = path.join(
        config.bot.logDir,
        `credentials_${withdrawalId}_${Date.now()}.json`
      );
      
      fs.writeFileSync(
        tempCredentialsFile,
        JSON.stringify({
          passphrase,
          recipientAddress,
          amount,
        }),
        { encoding: 'utf8' }
      );
      
      // Spawn bot process
      const botProcess = spawn('node', [
        botScriptPath,
        '--withdrawal',
        withdrawalId.toString(),
        '--credentials',
        tempCredentialsFile,
      ]);
      
      // Handle bot process output
      botProcess.stdout.on('data', (data) => {
        console.log(`Bot stdout: ${data}`);
      });
      
      botProcess.stderr.on('data', (data) => {
        console.error(`Bot stderr: ${data}`);
      });
      
      // Handle bot process completion
      botProcess.on('close', async (code) => {
        // Delete temporary credentials file
        if (fs.existsSync(tempCredentialsFile)) {
          fs.unlinkSync(tempCredentialsFile);
        }
        
        if (code === 0) {
          // Update withdrawal status to COMPLETED
          await WithdrawalRepository.updateStatus(
            withdrawalId,
            WithdrawalStatus.COMPLETED,
            'Withdrawal completed successfully'
          );
          
          // Publish event
          eventSystem.publish(EventType.WITHDRAWAL_COMPLETED, { withdrawalId });
        } else {
          // Update withdrawal status to FAILED
          await WithdrawalRepository.updateStatus(
            withdrawalId,
            WithdrawalStatus.FAILED,
            `Withdrawal failed with exit code ${code}`
          );
          
          // Publish event
          eventSystem.publish(EventType.WITHDRAWAL_FAILED, { 
            withdrawalId,
            exitCode: code
          });
        }
      });
      
      // Handle bot process error
      botProcess.on('error', async (error) => {
        // Delete temporary credentials file
        if (fs.existsSync(tempCredentialsFile)) {
          fs.unlinkSync(tempCredentialsFile);
        }
        
        // Update withdrawal status to FAILED
        await WithdrawalRepository.updateStatus(
          withdrawalId,
          WithdrawalStatus.FAILED,
          `Bot process error: ${error.message}`
        );
        
        // Publish event
        eventSystem.publish(EventType.WITHDRAWAL_FAILED, { 
          withdrawalId,
          error: error.message
        });
      });
    } catch (error) {
      // Update withdrawal status to FAILED
      await WithdrawalRepository.updateStatus(
        withdrawalId,
        WithdrawalStatus.FAILED,
        `Failed to execute bot process: ${(error as Error).message}`
      );
      
      // Publish event
      eventSystem.publish(EventType.WITHDRAWAL_FAILED, { 
        withdrawalId,
        error: (error as Error).message
      });
      
      throw error;
    }
  }

  /**
   * Cancel a withdrawal attempt
   * @param id Withdrawal attempt ID
   * @returns Updated withdrawal attempt or null if not found or already completed
   */
  async cancelWithdrawal(id: number): Promise<any> {
    try {
      const cancelledWithdrawal = await WithdrawalRepository.cancel(id);
      if (!cancelledWithdrawal) {
        throw new Error('Withdrawal attempt not found or cannot be cancelled');
      }
      
      return cancelledWithdrawal;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find pending withdrawals scheduled for execution
   * @param maxTimeToRelease Maximum time in milliseconds before scheduled time
   * @returns List of withdrawal attempts ready for execution
   */
  async findPendingScheduled(maxTimeToRelease: number = 1800000): Promise<any[]> {
    try {
      return await WithdrawalRepository.findPendingScheduled(maxTimeToRelease);
    } catch (error) {
      throw error;
    }
  }
}
/**
 * Decrypts the wallet passphrase using AES-256-CBC.
 * Replace 'your-secret-key' with your actual key management logic.
 */
function decryptWalletPassphrase(encryptedPassphrase: Buffer, iv: Buffer): string {
  const key = Buffer.from(config.wallet.passphraseKey, 'hex'); // Make sure to store your key securely!
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  let decrypted = decipher.update(encryptedPassphrase);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString('utf8');
}

export default new WithdrawalService();
