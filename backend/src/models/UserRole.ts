import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db';
import { UserRole } from '../types';
import UserModel from './User';
import RoleModel from './Role';

// Define interface for UserRole creation attributes
interface UserRoleCreationAttributes extends Optional<UserRole, 'id'> {}

// Define UserRole model for many-to-many relationship
class UserRoleModel extends Model<UserRole, UserRoleCreationAttributes> implements UserRole {
  public id!: number;
  public userId!: number;
  public roleId!: number;
}

// Initialize UserRole model
UserRoleModel.init(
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
    roleId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: RoleModel,
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'user_roles',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'roleId'],
      },
    ],
  }
);

// Set up associations
UserModel.belongsToMany(RoleModel, {
  through: UserRoleModel,
  foreignKey: 'userId',
  otherKey: 'roleId',
  as: 'roles',
});

RoleModel.belongsToMany(UserModel, {
  through: UserRoleModel,
  foreignKey: 'roleId',
  otherKey: 'userId',
  as: 'users',
});

export default UserRoleModel;
