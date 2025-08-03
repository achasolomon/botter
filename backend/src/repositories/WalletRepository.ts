import { WalletModel, RecipientAddressModel } from '../models';
import { Wallet, WalletCreationAttributes, RecipientAddress } from '../types';
import crypto from 'crypto';
import config from '../config';

/**
 * Repository class for Wallet-related database operations
 */
class WalletRepository {
  /**
   * Find a wallet by ID
   * @param id Wallet ID
   * @returns Wallet with recipient addresses or null if not found
   */
  async findById(id: number): Promise<Wallet | null> {
    return await WalletModel.findByPk(id, {
      include: [
        {
          model: RecipientAddressModel,
          as: 'recipientAddresses',
        },
      ],
    });
  }

  /**
   * Find wallets by user ID
   * @param userId User ID
   * @returns List of wallets with recipient addresses
   */
  async findByUserId(userId: number): Promise<Wallet[]> {
    return await WalletModel.findAll({
      where: { userId },
      include: [
        {
          model: RecipientAddressModel,
          as: 'recipientAddresses',
        },
      ],
    });
  }

  /**
   * Create a new wallet
   * @param walletData Wallet creation data
   * @returns Created wallet
   */
  async create(walletData: WalletCreationAttributes): Promise<Wallet> {
    // Create wallet with encrypted passphrase
    const wallet = await WalletModel.create({
      userId: walletData.userId,
      name: walletData.name,
      passphrase: walletData.passphrase, // Will be encrypted by model hook
    });
    
    // Return wallet with recipient addresses (empty at this point)
    return await this.findById(wallet.id) as Wallet;
  }

  /**
   * Update a wallet
   * @param id Wallet ID
   * @param walletData Wallet update data
   * @returns Updated wallet or null if not found
   */
  async update(id: number, walletData: Partial<WalletCreationAttributes>): Promise<Wallet | null> {
    // Find wallet
    const wallet = await WalletModel.findByPk(id);
    
    if (!wallet) {
      return null;
    }
    
    // Update wallet
    if (walletData.name) wallet.name = walletData.name;
    
    // If passphrase is provided, encrypt it
    if (walletData.passphrase) {
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipheriv(
        config.encryption.algorithm,
        Buffer.from(config.encryption.key, 'hex'),
        iv
      );
      
      let encrypted = cipher.update(walletData.passphrase, 'utf8');
      encrypted = Buffer.concat([encrypted, cipher.final()]);
      
      wallet.encryptedPassphrase = encrypted;
      wallet.passphraseIv = iv;
    }
    
    await wallet.save();
    
    // Return updated wallet with recipient addresses
    return await this.findById(id);
  }

  /**
   * Delete a wallet
   * @param id Wallet ID
   * @returns True if successful, false if wallet not found
   */
  async delete(id: number): Promise<boolean> {
    const wallet = await WalletModel.findByPk(id);
    
    if (!wallet) {
      return false;
    }
    
    await wallet.destroy();
    
    return true;
  }

  /**
   * Add a recipient address to a wallet
   * @param walletId Wallet ID
   * @param address Recipient address
   * @param label Address label
   * @param isDefault Whether this is the default address
   * @returns Created recipient address or null if wallet not found
   */
  async addRecipientAddress(
    walletId: number,
    address: string,
    label: string,
    isDefault: boolean = false
  ): Promise<RecipientAddress | null> {
    // Check if wallet exists
    const wallet = await WalletModel.findByPk(walletId);
    
    if (!wallet) {
      return null;
    }
    
    // Create recipient address
    return await RecipientAddressModel.create({
      walletId,
      address,
      label,
      isDefault,
    });
  }

  /**
   * Update a recipient address
   * @param id Recipient address ID
   * @param address Updated address
   * @param label Updated label
   * @param isDefault Whether this is the default address
   * @returns Updated recipient address or null if not found
   */
  async updateRecipientAddress(
    id: number,
    address?: string,
    label?: string,
    isDefault?: boolean
  ): Promise<RecipientAddress | null> {
    // Find recipient address
    const recipientAddress = await RecipientAddressModel.findByPk(id);
    
    if (!recipientAddress) {
      return null;
    }
    
    // Update recipient address
    if (address) recipientAddress.address = address;
    if (label) recipientAddress.label = label;
    if (isDefault !== undefined) recipientAddress.isDefault = isDefault;
    
    await recipientAddress.save();
    
    return recipientAddress;
  }

  /**
   * Delete a recipient address
   * @param id Recipient address ID
   * @returns True if successful, false if not found
   */
  async deleteRecipientAddress(id: number): Promise<boolean> {
    const recipientAddress = await RecipientAddressModel.findByPk(id);
    
    if (!recipientAddress) {
      return false;
    }
    
    await recipientAddress.destroy();
    
    return true;
  }

  /**
   * Get the default recipient address for a wallet
   * @param walletId Wallet ID
   * @returns Default recipient address or null if not found
   */
  async getDefaultRecipientAddress(walletId: number): Promise<RecipientAddress | null> {
    return await RecipientAddressModel.findOne({
      where: {
        walletId,
        isDefault: true,
      },
    });
  }
}

export default new WalletRepository();
