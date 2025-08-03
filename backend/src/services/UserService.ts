import { UserCreationAttributes, RoleName } from '../types';
import { UserRepository } from '../repositories';
import eventSystem from '../events/eventSystem';
import { EventType } from '../types';

/**
 * Service class for user-related operations
 */
class UserService {
  /**
   * Get user by ID
   * @param id User ID
   * @returns User data
   */
  async getUserById(id: number): Promise<any> {
    try {
      const user = await UserRepository.findById(id);
      if (!user) {
        throw new Error('User not found');
      }
      
      // Return user without sensitive data
      const { passwordHash, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all users with optional filtering and pagination
   * @param options Search options
   * @returns List of users
   */
  async getAllUsers(options: {
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  } = {}): Promise<{ users: any[]; total: number }> {
    try {
      const { users, total } = await UserRepository.findAll(options);
      
      // Remove sensitive data from users
      const sanitizedUsers = users.map(user => {
        const { passwordHash, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
      
      return {
        users: sanitizedUsers,
        total,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user
   * @param id User ID
   * @param userData User update data
   * @returns Updated user
   */
  async updateUser(id: number, userData: Partial<UserCreationAttributes>): Promise<any> {
    try {
      const updatedUser = await UserRepository.update(id, userData);
      if (!updatedUser) {
        throw new Error('User not found');
      }
      
      // Publish event
      eventSystem.publish(EventType.USER_UPDATED, { userId: id });
      
      // Return user without sensitive data
      const { passwordHash, ...userWithoutPassword } = updatedUser;
      return userWithoutPassword;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user roles
   * @param id User ID
   * @param roles Array of role names
   * @returns Updated user
   */
  async updateUserRoles(id: number, roles: RoleName[]): Promise<any> {
    try {
      const updatedUser = await UserRepository.updateRoles(id, roles);
      if (!updatedUser) {
        throw new Error('User not found');
      }
      
      // Publish event
      eventSystem.publish(EventType.USER_UPDATED, { userId: id, rolesUpdated: true });
      
      // Return user without sensitive data
      const { passwordHash, ...userWithoutPassword } = updatedUser;
      return userWithoutPassword;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete user (soft delete)
   * @param id User ID
   * @returns Success status
   */
  async deleteUser(id: number): Promise<{ success: boolean }> {
    try {
      const success = await UserRepository.delete(id);
      if (!success) {
        throw new Error('User not found');
      }
      
      // Publish event
      eventSystem.publish(EventType.USER_DELETED, { userId: id });
      
      return { success };
    } catch (error) {
      throw error;
    }
  }
}

export default new UserService();
