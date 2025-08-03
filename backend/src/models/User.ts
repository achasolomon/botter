import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db';
import { User } from '../types';
import bcrypt from 'bcrypt';
import config from '../config';

// Define interface for User creation attributes
interface UserCreationAttributes extends Optional<User, 'id' | 'passwordHash' | 'isActive' | 'lastLogin' | 'createdAt' | 'updatedAt'> {
  password: string;
}

// Define User model
class UserModel extends Model<User, UserCreationAttributes> implements User {
  public id!: number;
  public email!: string;
  public firstName!: string;
  public lastName!: string;
  public passwordHash!: string;
  public isActive!: boolean;
  public lastLogin?: Date;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Helper method to check password
  public async checkPassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.passwordHash);
  }
}

// Initialize User model
UserModel.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    lastLogin: {
      type: DataTypes.DATE,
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
    tableName: 'users',
    hooks: {
      // Hash password before saving
      beforeCreate: async (user: UserModel) => {
        if (user.changed('passwordHash')) {
          const password = user.getDataValue('passwordHash');
          const hash = await bcrypt.hash(password, config.auth.saltRounds);
          user.setDataValue('passwordHash', hash);
        }
      },
      // Hash password before updating
      beforeUpdate: async (user: UserModel) => {
        if (user.changed('passwordHash')) {
          const password = user.getDataValue('passwordHash');
          const hash = await bcrypt.hash(password, config.auth.saltRounds);
          user.setDataValue('passwordHash', hash);
        }
      },
    },
  }
);

export default UserModel;
