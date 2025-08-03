import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db';
import { WithdrawalAttempt, WithdrawalStatus } from '../types';
import WalletModel from './Wallet';
import RecipientAddressModel from './RecipientAddress';

// Define interface for WithdrawalAttempt creation attributes
interface WithdrawalAttemptCreationAttributes extends Optional<WithdrawalAttempt, 'id' | 'status' | 'startTime' | 'endTime' | 'resultMessage' | 'createdAt' | 'updatedAt'> {}

// Define WithdrawalAttempt model
class WithdrawalAttemptModel extends Model<WithdrawalAttempt, WithdrawalAttemptCreationAttributes> implements WithdrawalAttempt {
  public id!: number;
  public walletId!: number;
  public recipientAddressId!: number;
  public amount!: number;
  public status!: WithdrawalStatus;
  public scheduledTime?: Date;
  public startTime?: Date;
  public endTime?: Date;
  public resultMessage?: string;
  public createdAt!: Date;
  public updatedAt!: Date;
}

// Initialize WithdrawalAttempt model
WithdrawalAttemptModel.init(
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
    recipientAddressId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: RecipientAddressModel,
        key: 'id',
      },
    },
    amount: {
      type: DataTypes.DECIMAL(18, 8),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(WithdrawalStatus)),
      allowNull: false,
      defaultValue: WithdrawalStatus.PENDING,
    },
    scheduledTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    endTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    resultMessage: {
      type: DataTypes.TEXT,
      allowNull: true,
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
    tableName: 'withdrawal_attempts',
  }
);

// Set up associations
WalletModel.hasMany(WithdrawalAttemptModel, {
  foreignKey: 'walletId',
  as: 'withdrawalAttempts',
});

WithdrawalAttemptModel.belongsTo(WalletModel, {
  foreignKey: 'walletId',
  as: 'wallet',
});

RecipientAddressModel.hasMany(WithdrawalAttemptModel, {
  foreignKey: 'recipientAddressId',
  as: 'withdrawalAttempts',
});

WithdrawalAttemptModel.belongsTo(RecipientAddressModel, {
  foreignKey: 'recipientAddressId',
  as: 'recipientAddress',
});

export default WithdrawalAttemptModel;
