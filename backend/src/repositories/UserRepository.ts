import { UserModel, RoleModel } from '../models';
import { User, UserCreationAttributes, RoleName } from '../types';
import { Op } from 'sequelize';

/**
 * Repository class for User-related database operations
 */
class UserRepository {
  /**
   * Find a user by ID
   * @param id User ID
   * @returns User with roles or null if not found
   */
  async findById(id: number): Promise<User | null> {
    return await UserModel.findByPk(id, {
      include: [
        {
          model: RoleModel,
          as: 'roles',
          through: { attributes: [] }, // Don't include junction table
        },
      ],
    });
  }

  /**
   * Find a user by email
   * @param email User email
   * @returns User with roles or null if not found
   */
  async findByEmail(email: string): Promise<User | null> {
    return await UserModel.findOne({
      where: { email },
      include: [
        {
          model: RoleModel,
          as: 'roles',
          through: { attributes: [] }, // Don't include junction table
        },
      ],
    });
  }

  /**
   * Find all users with optional filtering and pagination
   * @param options Search options
   * @returns List of users with roles
   */
  async findAll(options: {
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  } = {}): Promise<{ users: User[]; total: number }> {
    const { search, isActive, page = 1, limit = 10 } = options;
    
    // Build where clause
    const where: any = {};
    
    if (search) {
      where[Op.or] = [
        { email: { [Op.like]: `%${search}%` } },
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
      ];
    }
    
    if (isActive !== undefined) {
      where.isActive = isActive;
    }
    
    // Calculate offset
    const offset = (page - 1) * limit;
    
    // Execute query
    const { count, rows } = await UserModel.findAndCountAll({
      where,
      include: [
        {
          model: RoleModel,
          as: 'roles',
          through: { attributes: [] }, // Don't include junction table
        },
      ],
      limit,
      offset,
      distinct: true,
    });
    
    return {
      users: rows,
      total: count,
    };
  }

  /**
   * Create a new user
   * @param userData User creation data
   * @param roles Array of role names to assign
   * @returns Created user
   */
  async create(userData: UserCreationAttributes, roles: RoleName[] = [RoleName.OPERATOR]): Promise<User> {
    // Start transaction
    const transaction = await UserModel.sequelize!.transaction();
    
    try {
      // Create user
      const user = await UserModel.create(
        {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          password: userData.password, // Required by UserCreationAttributes
          passwordHash: userData.password, // Will be hashed by model hook
          isActive: true,
        },
        { transaction }
      );
      
      // Find roles
      const roleModels = await RoleModel.findAll({
        where: {
          name: {
            [Op.in]: roles,
          },
        },
        transaction,
      });
      // Assign roles
      await (user as any).setRoles(roleModels, { transaction });
      
      // Commit transaction
      await transaction.commit();
      
      // Return user with roles
      return await this.findById(user.id) as User;
    } catch (error) {
      // Rollback transaction on error
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Update a user
   * @param id User ID
   * @param userData User update data
   * @returns Updated user or null if not found
   */
  async update(id: number, userData: Partial<UserCreationAttributes>): Promise<User | null> {
    // Find user
    const user = await UserModel.findByPk(id);
    
    if (!user) {
      return null;
    }
    
    // Update user
    if (userData.email) user.email = userData.email;
    if (userData.firstName) user.firstName = userData.firstName;
    if (userData.lastName) user.lastName = userData.lastName;
    if (userData.password) user.passwordHash = userData.password; // Will be hashed by model hook
    
    await user.save();
    
    // Return updated user with roles
    return await this.findById(id);
  }

  /**
   * Update user roles
   * @param id User ID
   * @param roles Array of role names
   * @returns Updated user or null if not found
   */
  async updateRoles(id: number, roles: RoleName[]): Promise<User | null> {
    // Find user
    const user = await UserModel.findByPk(id);
    
    if (!user) {
      return null;
    }
    
    // Find roles
    const roleModels = await RoleModel.findAll({
      where: {
        name: {
          [Op.in]: roles,
        },
      },
    });

    // Set roles
    await (user as any).setRoles(roleModels);

    // Return updated user with roles
    return await this.findById(id);
  }

  /**
   * Delete a user (soft delete by setting isActive to false)
   * @param id User ID
   * @returns True if successful, false if user not found
   */
  async delete(id: number): Promise<boolean> {
    const user = await UserModel.findByPk(id);
    
    if (!user) {
      return false;
    }
    
    user.isActive = false;
    await user.save();
    
    return true;
  }

  /**
   * Update user's last login timestamp
   * @param id User ID
   * @returns True if successful, false if user not found
   */
  async updateLastLogin(id: number): Promise<boolean> {
    const user = await UserModel.findByPk(id);
    
    if (!user) {
      return false;
    }
    
    user.lastLogin = new Date();
    await user.save();
    
    return true;
  }
}

export default new UserRepository();
