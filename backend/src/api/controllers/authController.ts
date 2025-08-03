import express from 'express';
import { body, validationResult } from 'express-validator';
import { AuthService } from '../../services';
import { ApiResponse } from '../../types';
import { Request, Response } from 'express';

const router = express.Router();

/**
 * @route POST /api/v1/auth/register
 * @desc Register a new user
 * @access Public
 */
interface RegisterRequestBody {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

interface RegisterResponseData {
  // Adjust this interface based on what AuthService.register returns
  // For now, using 'any' as a placeholder
  [key: string]: any;
}


router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .matches(/\d/)
      .withMessage('Password must contain a number')
      .matches(/[A-Z]/)
      .withMessage('Password must contain an uppercase letter'),
  ],
  async (
    req: Request<Record<string, any>, unknown, RegisterRequestBody>,
    res: Response<ApiResponse<RegisterResponseData | null>>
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

      // Register user
      const user: RegisterResponseData = await AuthService.register(req.body);

      return res.status(201).json({
        success: true,
        data: user,
        message: 'User registered successfully',
      } as ApiResponse<typeof user>);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: 'Registration failed',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

/**
 * @route POST /api/v1/auth/login
 * @desc Login user
 * @access Public
 */
interface LoginRequestBody {
  email: string;
  password: string;
}

interface LoginResponseData {
  // Adjust this interface based on what AuthService.login returns
  [key: string]: any;
}

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (
    req: Request<Record<string, any>, unknown, LoginRequestBody>,
    res: Response<ApiResponse<LoginResponseData | null>>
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

      // Login user
      const authResponse: LoginResponseData = await AuthService.login(req.body);

      return res.status(200).json({
        success: true,
        data: authResponse,
        message: 'Login successful',
      } as ApiResponse<typeof authResponse>);
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: 'Authentication failed',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

/**
 * @route POST /api/v1/auth/refresh-token
 * @desc Refresh authentication token
 * @access Public
 */
interface RefreshTokenRequestBody {
  refreshToken: string;
}

interface RefreshTokenResponseData {
  // Adjust this interface based on what AuthService.refreshToken returns
  [key: string]: any;
}

router.post(
  '/refresh-token',
  [body('refreshToken').notEmpty().withMessage('Refresh token is required')],
  async (
    req: Request<Record<string, any>, unknown, RefreshTokenRequestBody>,
    res: Response<ApiResponse<RefreshTokenResponseData | null>>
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

      // Refresh token
      const result: RefreshTokenResponseData = await AuthService.refreshToken(req.body.refreshToken);

      return res.status(200).json({
        success: true,
        data: result,
        message: 'Token refreshed successfully',
      } as ApiResponse<typeof result>);
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: 'Token refresh failed',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

export default router;
