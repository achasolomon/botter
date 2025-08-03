import { WalletCreationAttributes } from '../types';
import { WalletRepository } from '../repositories';
import eventSystem from '../events/eventSystem';
import { EventType } from '../types';

/**
 * Service class for wallet-related operations
 */
class WalletService {
  /**
   * Get wallet by ID
   * @param id Wallet ID
   * @returns Wallet data with recipient addresses
   */
  async getWalletById(id: number): Promise<any> {
    try {
      const wallet = await WalletRepository.findById(id);
      if (!wallet) {
        throw new Error('Wallet not found');
      }
      
      // Return wallet without exposing encrypted passphrase
      const { encryptedPassphrase, passphraseIv, ...walletData } = wallet;
      
      return walletData;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get wallets by user ID
   * @param userId User ID
   * @returns List of wallets with recipient addresses
   */
  async getWalletsByUserId(userId: number): Promise<any[]> {
    try {
      const wallets = await WalletRepository.findByUserId(userId);
      
      // Return wallets without exposing encrypted passphrases
      return wallets.map(wallet => {
        const { encryptedPassphrase, passphraseIv, ...walletData } = wallet;
        return walletData;
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create a new wallet
   * @param walletData Wallet creation data
   * @returns Created wallet
   */
  async createWallet(walletData: WalletCreationAttributes): Promise<any> {
    try {
      const wallet = await WalletRepository.create(walletData);
      
      // Publish event
      eventSystem.publish(EventType.WALLET_CREATED, { 
        walletId: wallet.id,
        userId: wallet.userId
      });
      
      // Return wallet without exposing encrypted passphrase
      const { encryptedPassphrase, passphraseIv, ...walletJson } = wallet;
      
      return walletJson;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update a wallet
   * @param id Wallet ID
   * @param walletData Wallet update data
   * @returns Updated wallet
   */
  async updateWallet(id: number, walletData: Partial<WalletCreationAttributes>): Promise<any> {
    try {
      const updatedWallet = await WalletRepository.update(id, walletData);
      if (!updatedWallet) {
        throw new Error('Wallet not found');
      }
      
      // Publish event
      eventSystem.publish(EventType.WALLET_UPDATED, { walletId: id });
      
      // Return wallet without exposing encrypted passphrase
      const { encryptedPassphrase, passphraseIv, ...walletJson } = updatedWallet;
      
      return walletJson;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete a wallet
   * @param id Wallet ID
   * @returns Success status
   */
  async deleteWallet(id: number): Promise<{ success: boolean }> {
    try {
      // Get wallet first to have userId for event
      const wallet = await WalletRepository.findById(id);
      if (!wallet) {
        throw new Error('Wallet not found');
      }
      
      const userId = wallet.userId;
      
      // Delete wallet
      const success = await WalletRepository.delete(id);
      if (!success) {
        throw new Error('Failed to delete wallet');
      }
      
      // Publish event
      eventSystem.publish(EventType.WALLET_DELETED, { 
        walletId: id,
        userId: userId
      });
      
      return { success };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Add a recipient address to a wallet
   * @param walletId Wallet ID
   * @param address Recipient address
   * @param label Address label
   * @param isDefault Whether this is the default address
   * @returns Created recipient address
   */
  async addRecipientAddress(
    walletId: number,
    address: string,
    label: string,
    isDefault: boolean = false
  ): Promise<any> {
    try {
      const recipientAddress = await WalletRepository.addRecipientAddress(
        walletId,
        address,
        label,
        isDefault
      );
      
      if (!recipientAddress) {
        throw new Error('Wallet not found');
      }
      
      return recipientAddress;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update a recipient address
   * @param id Recipient address ID
   * @param address Updated address
   * @param label Updated label
   * @param isDefault Whether this is the default address
   * @returns Updated recipient address
   */
  async updateRecipientAddress(
    id: number,
    address?: string,
    label?: string,
    isDefault?: boolean
  ): Promise<any> {
    try {
      const updatedAddress = await WalletRepository.updateRecipientAddress(
        id,
        address,
        label,
        isDefault
      );
      
      if (!updatedAddress) {
        throw new Error('Recipient address not found');
      }
      
      return updatedAddress;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete a recipient address
   * @param id Recipient address ID
   * @returns Success status
   */
  async deleteRecipientAddress(id: number): Promise<{ success: boolean }> {
    try {
      const success = await WalletRepository.deleteRecipientAddress(id);
      if (!success) {
        throw new Error('Recipient address not found');
      }
      
      return { success };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get the default recipient address for a wallet
   * @param walletId Wallet ID
   * @returns Default recipient address or null if not found
   */
  async getDefaultRecipientAddress(walletId: number): Promise<any> {
    try {
      return await WalletRepository.getDefaultRecipientAddress(walletId);
    } catch (error) {
      throw error;
    }
  }
}

export default new WalletService();
