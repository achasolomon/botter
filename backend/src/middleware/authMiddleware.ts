import { Request, Response, NextFunction } from 'express';
import { AuthTokenPayload } from '../types';
import { AuthService } from '../services';

/**
 * Authentication middleware
 * Verifies JWT token and adds user data to request
 */
export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication token is required',
      });
    }

    // Extract token
    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = AuthService.verifyToken(token);

    // Add user data to request
    (req as any).user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: (error as Error).message,
    });
  }
};

/**
 * Role-based access control middleware
 * Checks if user has required roles
 * @param allowedRoles Array of allowed roles
 */
export const roleMiddleware = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user as AuthTokenPayload;

      // Check if user has any of the allowed roles
      const hasRole = user.roles.some(role => allowedRoles.includes(role));

      if (!hasRole) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to access this resource',
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: 'Server error',
        message: (error as Error).message,
      });
    }
  };
};
