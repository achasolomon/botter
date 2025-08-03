import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db';
import { RecipientAddress } from '../types';
import WalletModel from './Wallet';
import { Op } from 'sequelize';

// Define interface for RecipientAddress creation attributes
interface RecipientAddressCreationAttributes extends Optional<RecipientAddress, 'id' | 'isDefault' | 'createdAt'> {}

// Define RecipientAddress model
class RecipientAddressModel extends Model<RecipientAddress, RecipientAddressCreationAttributes> implements RecipientAddress {
  public id!: number;
  public walletId!: number;
  public address!: string;
  public label!: string;
  public isDefault!: boolean;
  public createdAt!: Date;
}

// Initialize RecipientAddress model
RecipientAddressModel.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    walletId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: WalletModel,
        key: 'id',
      },
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    label: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'recipient_addresses',
    timestamps: true,
    updatedAt: false,
    hooks: {
      // Ensure only one default address per wallet
      beforeCreate: async (address: RecipientAddressModel) => {
        if (address.isDefault) {
          await RecipientAddressModel.update(
            { isDefault: false },
            { where: { walletId: address.walletId, isDefault: true } }
          );
        }
      },
      beforeUpdate: async (address: RecipientAddressModel) => {
        if (address.changed('isDefault') && address.isDefault) {
          await RecipientAddressModel.update(
            { isDefault: false },
            { where: { walletId: address.walletId, isDefault: true, id: { [Op.ne]: address.id } } }
          );
        }
      },
    },
  }
);

// Set up associations
WalletModel.hasMany(RecipientAddressModel, {
  foreignKey: 'walletId',
  as: 'recipientAddresses',
});

RecipientAddressModel.belongsTo(WalletModel, {
  foreignKey: 'walletId',
  as: 'wallet',
});

export default RecipientAddressModel;
