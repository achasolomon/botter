import express from 'express';
import { param, body, query, validationResult } from 'express-validator';
import { UserService } from '../../services';
import { ApiResponse, RoleName } from '../../types';
import { authMiddleware, roleMiddleware } from '../../middleware/authMiddleware';

const router = express.Router();

/**
 * @route GET /api/v1/users
 * @desc Get all users with pagination and filtering
 * @access Private (Admin, Manager)
 */
interface GetAllUsersQuery {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

interface GetAllUsersRequest extends express.Request<{}, any, any, GetAllUsersQuery> {}

router.get(
  '/',
  [
    authMiddleware,
    roleMiddleware([RoleName.ADMIN, RoleName.MANAGER]),
    query('search').optional().isString(),
    query('isActive').optional().isBoolean(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  async (req: GetAllUsersRequest, res: express.Response<ApiResponse<any>>) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: errors.array()[0].msg,
        } as ApiResponse<null>);
      }

      // Parse query parameters
      const options: GetAllUsersQuery = {
        search: req.query.search,
        isActive: typeof req.query.isActive === 'string'
          ? req.query.isActive === 'true'
          : req.query.isActive,
        page: req.query.page ? parseInt(req.query.page as any) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as any) : 10,
      };

      // Get users
      const result = await UserService.getAllUsers(options);

      return res.status(200).json({
        success: true,
        data: result,
        message: 'Users retrieved successfully',
      } as ApiResponse<typeof result>);
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: 'Server error',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

/**
 * @route GET /api/v1/users/:id
 * @desc Get user by ID
 * @access Private (Admin, Manager, Self)
 */
interface GetUserByIdParams {
  id: string;
}

interface GetUserByIdRequest extends express.Request<GetUserByIdParams> {}

router.get(
  '/:id',
  [
    authMiddleware,
    param('id').isInt({ min: 1 }),
  ],
  async (
    req: express.Request,
    res: express.Response<ApiResponse<any>>
  ) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: errors.array()[0].msg,
        } as ApiResponse<null>);
      }

      const userId = parseInt(req.params.id);
      
      // Check if user is requesting their own data or has admin/manager role
      const requestingUserId = (req as any).user.userId;
      const userRoles = (req as any).user.roles;
      
      if (
        userId !== requestingUserId &&
        !userRoles.includes(RoleName.ADMIN) &&
        !userRoles.includes(RoleName.MANAGER)
      ) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to access this resource',
        } as ApiResponse<null>);
      }

      // Get user
      const user = await UserService.getUserById(userId);

      return res.status(200).json({
        success: true,
        data: user,
        message: 'User retrieved successfully',
      } as ApiResponse<typeof user>);
    } catch (error) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

/**
 * @route PUT /api/v1/users/:id
 * @desc Update user
 * @access Private (Admin, Manager, Self)
 */
interface UpdateUserParams {
  id: string;
}

interface UpdateUserBody {
  firstName?: string;
  lastName?: string;
  password?: string;
}

interface UpdateUserParams {
  id: string;
}

interface UpdateUserBody {
  firstName?: string;
  lastName?: string;
  password?: string;
}

interface UpdateUserRequest extends express.Request<UpdateUserParams, any, UpdateUserBody> {}

router.put(
  '/:id',
  [
    authMiddleware,
    param('id').isInt({ min: 1 }),
    body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
    body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
    body('password')
      .optional()
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .matches(/\d/)
      .withMessage('Password must contain a number')
      .matches(/[A-Z]/)
      .withMessage('Password must contain an uppercase letter'),
  ],
  async (
    req: UpdateUserRequest,
    res: express.Response<ApiResponse<any>>
  ) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: errors.array()[0].msg,
        } as ApiResponse<null>);
      }

      const userId = parseInt(req.params.id);
      
      // Check if user is updating their own data or has admin/manager role
      const requestingUserId = (req as any).user.userId;
      const userRoles = (req as any).user.roles;
      
      if (
        userId !== requestingUserId &&
        !userRoles.includes(RoleName.ADMIN) &&
        !userRoles.includes(RoleName.MANAGER)
      ) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to update this user',
        } as ApiResponse<null>);
      }

      // Update user
      const updatedUser = await UserService.updateUser(userId, req.body);

      return res.status(200).json({
        success: true,
        data: updatedUser,
        message: 'User updated successfully',
      } as ApiResponse<typeof updatedUser>);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: 'Update failed',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

/**
 * @route PUT /api/v1/users/:id/roles
 * @desc Update user roles
 * @access Private (Admin only)
 */
router.put(
  '/:id/roles',
  [
    authMiddleware,
    roleMiddleware([RoleName.ADMIN]),
    param('id').isInt({ min: 1 }),
    body('roles').isArray().withMessage('Roles must be an array'),
    body('roles.*').isIn(Object.values(RoleName)).withMessage('Invalid role'),
  ],
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: errors.array()[0].msg,
        } as ApiResponse<null>);
      }

      const userId = parseInt(req.params.id);
      const roles = req.body.roles as RoleName[];

      // Update user roles
      const updatedUser = await UserService.updateUserRoles(userId, roles);

      return res.status(200).json({
        success: true,
        data: updatedUser,
        message: 'User roles updated successfully',
      } as ApiResponse<typeof updatedUser>);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: 'Update failed',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

/**
 * @route DELETE /api/v1/users/:id
 * @desc Delete user (soft delete)
 * @access Private (Admin only)
 */
router.delete(
  '/:id',
  [
    authMiddleware,
    roleMiddleware([RoleName.ADMIN]),
    param('id').isInt({ min: 1 }),
  ],
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: errors.array()[0].msg,
        } as ApiResponse<null>);
      }

      const userId = parseInt(req.params.id);

      // Delete user
      const result = await UserService.deleteUser(userId);

      return res.status(200).json({
        success: true,
        data: result,
        message: 'User deleted successfully',
      } as ApiResponse<typeof result>);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: 'Delete failed',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

export default router;
