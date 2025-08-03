import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db';
import { Role, RoleName } from '../types';

// Define interface for Role creation attributes
interface RoleCreationAttributes extends Optional<Role, 'id'> {}

// Define Role model
class RoleModel extends Model<Role, RoleCreationAttributes> implements Role {
  public id!: number;
  public name!: string;
  public description!: string;
}

// Initialize Role model
RoleModel.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'roles',
    timestamps: false,
  }
);

export default RoleModel;
