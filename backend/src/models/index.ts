import UserModel from './User';
import RoleModel from './Role';
import UserRoleModel from './UserRole';
import WalletModel from './Wallet';
import RecipientAddressModel from './RecipientAddress';
import WithdrawalAttemptModel from './WithdrawalAttempt';
import AuditLogModel from './AuditLog';

// Export all models
export {
  UserModel,
  RoleModel,
  UserRoleModel,
  WalletModel,
  RecipientAddressModel,
  WithdrawalAttemptModel,
  AuditLogModel
};

// Initialize database relationships
export const initializeModels = () => {
  // Relationships are already defined in individual model files
  // This function can be used to perform any additional initialization
  console.log('All models initialized');
};

export default {
  User: UserModel,
  Role: RoleModel,
  UserRole: UserRoleModel,
  Wallet: WalletModel,
  RecipientAddress: RecipientAddressModel,
  WithdrawalAttempt: WithdrawalAttemptModel,
  AuditLog: AuditLogModel,
  initializeModels
};
