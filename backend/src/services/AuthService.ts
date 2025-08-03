import { UserCreationAttributes, LoginCredentials, AuthResponse, AuthTokenPayload, RoleName } from '../types';
import { UserRepository } from '../repositories';
import jwt from 'jsonwebtoken';
import config from '../config';
import bcrypt from 'bcrypt';
import eventSystem from '../events/eventSystem';
import { EventType } from '../types';

/**
 * Service class for authentication-related operations
 */
class AuthService {
  /**
   * Register a new user
   * @param userData User registration data
   * @param roles Roles to assign to the user
   * @returns Created user
   */
  async register(userData: UserCreationAttributes, roles: RoleName[] = [RoleName.OPERATOR]): Promise<any> {
    try {
      // Check if user with email already exists
      const existingUser = await UserRepository.findByEmail(userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Create user
      const user = await UserRepository.create(userData, roles);

      // Publish event
      eventSystem.publish(EventType.USER_CREATED, { userId: user.id });

      // Return user without sensitive data
      const { passwordHash, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Login a user
   * @param credentials Login credentials
   * @returns Authentication response with tokens and user data
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Find user by email
      const user = await UserRepository.findByEmail(credentials.email);
      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Check if user is active
      if (!user.isActive) {
        throw new Error('User account is inactive');
      }

      // Check password
      const isPasswordValid = await bcrypt.compare(credentials.password, user.passwordHash);
      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Get user roles
      const roles: RoleName[] = user.roles ? user.roles.map((role: { name: RoleName }) => role.name) : [];

      // Generate tokens
      const token = this.generateToken(user.id, user.email, roles);
      const refreshToken = this.generateRefreshToken(user.id);

      // Update last login timestamp
      await UserRepository.updateLastLogin(user.id);

      // Return authentication response
      return {
        token,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          roles,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Refresh authentication token
   * @param refreshToken Refresh token
   * @returns New authentication token
   */
  async refreshToken(refreshToken: string): Promise<{ token: string }> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, config.auth.refreshTokenSecret) as { userId: number };

      // Find user
      const user = await UserRepository.findById(decoded.userId);
      if (!user) {
        throw new Error('Invalid refresh token');
      }

      // Check if user is active
      if (!user.isActive) {
        throw new Error('User account is inactive');
      }

      // Get user roles
      interface Role {
        name: RoleName;
      }
      const roles: RoleName[] = user.roles ? (user.roles as Role[]).map((role: Role) => role.name) : [];

      // Generate new token
      const token = this.generateToken(user.id, user.email, roles);

      return { token };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate JWT token
   * @param userId User ID
   * @param email User email
   * @param roles User roles
   * @returns JWT token
   */
  private generateToken(userId: number, email: string, roles: string[]): string {
    const payload: AuthTokenPayload = {
      userId,
      email,
      roles,
    };

    // Make sure config.auth.jwtSecret is a non-empty string
    if (!config.auth.jwtSecret) {
      throw new Error('JWT secret is not configured');
    }

    return jwt.sign(
      payload,
      config.auth.jwtSecret as jwt.Secret, // Explicitly type as jwt.Secret
      {
        expiresIn: config.auth.jwtExpiresIn
      } as jwt.SignOptions // Explicitly type as SignOptions
    );
  }

  /**
   * Generate refresh token
   * @param userId User ID
   * @returns Refresh token
   */
 private generateRefreshToken(userId: number): string {
  // Make sure config.auth.refreshTokenSecret is a non-empty string
  if (!config.auth.refreshTokenSecret) {
    throw new Error('Refresh token secret is not configured');
  }

  return jwt.sign(
    { userId }, 
    config.auth.refreshTokenSecret as jwt.Secret, // Explicitly type as jwt.Secret
    {
      expiresIn: config.auth.refreshTokenExpiresIn
    } as jwt.SignOptions // Explicitly type as SignOptions
  );
}

  /**
   * Verify JWT token
   * @param token JWT token
   * @returns Decoded token payload
   */
  verifyToken(token: string): AuthTokenPayload {
    try {
      return jwt.verify(token, config.auth.jwtSecret) as AuthTokenPayload;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
}

export default new AuthService();
