import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db';
import { Wallet } from '../types';
import UserModel from './User';
import crypto from 'crypto';
import config from '../config';

// Define interface for Wallet creation attributes
interface WalletCreationAttributes extends Optional<Wallet, 'id' | 'encryptedPassphrase' | 'passphraseIv' | 'createdAt' | 'updatedAt'> {
  passphrase: string;
}

// Define Wallet model
class WalletModel extends Model<Wallet, WalletCreationAttributes> implements Wallet {
  public id!: number;
  public userId!: number;
  public name!: string;
  public encryptedPassphrase!: Buffer;
  public passphraseIv!: Buffer;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Helper method to decrypt passphrase
  public decryptPassphrase(): string {
    const decipher = crypto.createDecipheriv(
      config.encryption.algorithm,
      Buffer.from(config.encryption.key, 'hex'),
      this.passphraseIv
    );
    
    let decrypted = decipher.update(this.encryptedPassphrase);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    
    return decrypted.toString();
  }
}

// Initialize Wallet model
WalletModel.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: UserModel,
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    encryptedPassphrase: {
      type: DataTypes.BLOB,
      allowNull: false,
    },
    passphraseIv: {
      type: DataTypes.BLOB,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'wallets',
    hooks: {
      // Encrypt passphrase before saving
      beforeCreate: async (wallet: any) => {
        if (wallet.getDataValue('passphrase')) {
          const passphrase = wallet.getDataValue('passphrase');
          const iv = crypto.randomBytes(16);
          const cipher = crypto.createCipheriv(
            config.encryption.algorithm,
            Buffer.from(config.encryption.key, 'hex'),
            iv
          );
          
          let encrypted = cipher.update(passphrase, 'utf8');
          encrypted = Buffer.concat([encrypted, cipher.final()]);
          
          wallet.setDataValue('encryptedPassphrase', encrypted);
          wallet.setDataValue('passphraseIv', iv);
          wallet.setDataValue('passphrase', undefined);
        }
      },
    },
  }
);

// Set up associations
UserModel.hasMany(WalletModel, {
  foreignKey: 'userId',
  as: 'wallets',
});

WalletModel.belongsTo(UserModel, {
  foreignKey: 'userId',
  as: 'user',
});

export default WalletModel;
