import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db';
import { AuditLog, LogLevel } from '../types';
import UserModel from './User';
import WithdrawalAttemptModel from './WithdrawalAttempt';

// Define interface for AuditLog creation attributes
interface AuditLogCreationAttributes extends Optional<AuditLog, 'id' | 'userId' | 'withdrawalAttemptId' | 'timestamp' | 'metadata'> {}

// Define AuditLog model
class AuditLogModel extends Model<AuditLog, AuditLogCreationAttributes> implements AuditLog {
  public id!: number;
  public userId?: number;
  public withdrawalAttemptId?: number;
  public level!: LogLevel;
  public source!: string;
  public message!: string;
  public timestamp!: Date;
  public metadata?: Record<string, any>;
}

// Initialize AuditLog model
AuditLogModel.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: {
        model: UserModel,
        key: 'id',
      },
    },
    withdrawalAttemptId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: {
        model: WithdrawalAttemptModel,
        key: 'id',
      },
    },
    level: {
      type: DataTypes.ENUM(...Object.values(LogLevel)),
      allowNull: false,
    },
    source: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'audit_logs',
    timestamps: false,
  }
);

// Set up associations
UserModel.hasMany(AuditLogModel, {
  foreignKey: 'userId',
  as: 'auditLogs',
});

AuditLogModel.belongsTo(UserModel, {
  foreignKey: 'userId',
  as: 'user',
});

WithdrawalAttemptModel.hasMany(AuditLogModel, {
  foreignKey: 'withdrawalAttemptId',
  as: 'auditLogs',
});

AuditLogModel.belongsTo(WithdrawalAttemptModel, {
  foreignKey: 'withdrawalAttemptId',
  as: 'withdrawalAttempt',
});

export default AuditLogModel;
