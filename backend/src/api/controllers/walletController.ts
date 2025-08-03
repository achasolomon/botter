import express from 'express';
import { param, body, query, validationResult } from 'express-validator';
import { WalletService } from '../services';
import { ApiResponse } from '../../types';
import { authMiddleware } from '../../middleware/authMiddleware';

const router = express.Router();

/**
 * @route GET /api/v1/wallets
 * @desc Get all wallets for the authenticated user
 * @access Private
 */
router.get(
  '/',
  [
    authMiddleware,
  ],
  async (req, res) => {
    try {
      const userId = (req as any).user.userId;

      // Get wallets
      const wallets = await WalletService.getWalletsByUserId(userId);

      return res.status(200).json({
        success: true,
        data: wallets,
        message: 'Wallets retrieved successfully',
      } as ApiResponse<typeof wallets>);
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
 * @route GET /api/v1/wallets/:id
 * @desc Get wallet by ID
 * @access Private
 */
router.get(
  '/:id',
  [
    authMiddleware,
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

      const walletId = parseInt(req.params.id);
      const userId = (req as any).user.userId;

      // Get wallet
      const wallet = await WalletService.getWalletById(walletId);

      // Check if wallet belongs to user
      if (wallet.userId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to access this wallet',
        } as ApiResponse<null>);
      }

      return res.status(200).json({
        success: true,
        data: wallet,
        message: 'Wallet retrieved successfully',
      } as ApiResponse<typeof wallet>);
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
 * @route POST /api/v1/wallets
 * @desc Create a new wallet
 * @access Private
 */
router.post(
  '/',
  [
    authMiddleware,
    body('name').notEmpty().withMessage('Wallet name is required'),
    body('passphrase').notEmpty().withMessage('Passphrase is required'),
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

      const userId = (req as any).user.userId;

      // Create wallet
      const wallet = await WalletService.createWallet({
        userId,
        name: req.body.name,
        passphrase: req.body.passphrase,
      });

      return res.status(201).json({
        success: true,
        data: wallet,
        message: 'Wallet created successfully',
      } as ApiResponse<typeof wallet>);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: 'Creation failed',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

/**
 * @route PUT /api/v1/wallets/:id
 * @desc Update wallet
 * @access Private
 */
router.put(
  '/:id',
  [
    authMiddleware,
    param('id').isInt({ min: 1 }),
    body('name').optional().notEmpty().withMessage('Wallet name cannot be empty'),
    body('passphrase').optional().notEmpty().withMessage('Passphrase cannot be empty'),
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

      const walletId = parseInt(req.params.id);
      const userId = (req as any).user.userId;

      // Get wallet to check ownership
      const existingWallet = await WalletService.getWalletById(walletId);

      // Check if wallet belongs to user
      if (existingWallet.userId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to update this wallet',
        } as ApiResponse<null>);
      }

      // Update wallet
      const updatedWallet = await WalletService.updateWallet(walletId, {
        name: req.body.name,
        passphrase: req.body.passphrase,
      });

      return res.status(200).json({
        success: true,
        data: updatedWallet,
        message: 'Wallet updated successfully',
      } as ApiResponse<typeof updatedWallet>);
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
 * @route DELETE /api/v1/wallets/:id
 * @desc Delete wallet
 * @access Private
 */
router.delete(
  '/:id',
  [
    authMiddleware,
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

      const walletId = parseInt(req.params.id);
      const userId = (req as any).user.userId;

      // Get wallet to check ownership
      const existingWallet = await WalletService.getWalletById(walletId);

      // Check if wallet belongs to user
      if (existingWallet.userId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to delete this wallet',
        } as ApiResponse<null>);
      }

      // Delete wallet
      const result = await WalletService.deleteWallet(walletId);

      return res.status(200).json({
        success: true,
        data: result,
        message: 'Wallet deleted successfully',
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

/**
 * @route POST /api/v1/wallets/:id/addresses
 * @desc Add recipient address to wallet
 * @access Private
 */
router.post(
  '/:id/addresses',
  [
    authMiddleware,
    param('id').isInt({ min: 1 }),
    body('address').notEmpty().withMessage('Address is required'),
    body('label').notEmpty().withMessage('Label is required'),
    body('isDefault').optional().isBoolean(),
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

      const walletId = parseInt(req.params.id);
      const userId = (req as any).user.userId;

      // Get wallet to check ownership
      const existingWallet = await WalletService.getWalletById(walletId);

      // Check if wallet belongs to user
      if (existingWallet.userId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to modify this wallet',
        } as ApiResponse<null>);
      }

      // Add recipient address
      const address = await WalletService.addRecipientAddress(
        walletId,
        req.body.address,
        req.body.label,
        req.body.isDefault || false
      );

      return res.status(201).json({
        success: true,
        data: address,
        message: 'Recipient address added successfully',
      } as ApiResponse<typeof address>);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: 'Creation failed',
        message: (error as Error).message,
      } as ApiResponse<null>);
    }
  }
);

export default router;
