import { WithdrawalAttemptModel, WalletModel, RecipientAddressModel, AuditLogModel } from '../models';
import { WithdrawalAttempt, WithdrawalStatus, WithdrawalAttemptCreationAttributes } from '../types';
import { Op } from 'sequelize';

/**
 * Repository class for WithdrawalAttempt-related database operations
 */
class WithdrawalRepository {
  /**
   * Find a withdrawal attempt by ID
   * @param id Withdrawal attempt ID
   * @returns Withdrawal attempt with related data or null if not found
   */
  async findById(id: number): Promise<WithdrawalAttempt | null> {
    return await WithdrawalAttemptModel.findByPk(id, {
      include: [
        {
          model: WalletModel,
          as: 'wallet',
        },
        {
          model: RecipientAddressModel,
          as: 'recipientAddress',
        },
        {
          model: AuditLogModel,
          as: 'auditLogs',
        },
      ],
    });
  }

  /**
   * Find withdrawal attempts by wallet ID
   * @param walletId Wallet ID
   * @param options Search options
   * @returns List of withdrawal attempts with related data
   */
  async findByWalletId(
    walletId: number,
    options: {
      status?: WithdrawalStatus;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ withdrawals: WithdrawalAttempt[]; total: number }> {
    const { status, page = 1, limit = 10 } = options;
    
    // Build where clause
    const where: any = { walletId };
    
    if (status) {
      where.status = status;
    }
    
    // Calculate offset
    const offset = (page - 1) * limit;
    
    // Execute query
    const { count, rows } = await WithdrawalAttemptModel.findAndCountAll({
      where,
      include: [
        {
          model: RecipientAddressModel,
          as: 'recipientAddress',
        },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });
    
    return {
      withdrawals: rows,
      total: count,
    };
  }

  /**
   * Find all withdrawal attempts with optional filtering and pagination
   * @param options Search options
   * @returns List of withdrawal attempts with related data
   */
  async findAll(options: {
    status?: WithdrawalStatus;
    userId?: number;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  } = {}): Promise<{ withdrawals: WithdrawalAttempt[]; total: number }> {
    const { status, userId, startDate, endDate, page = 1, limit = 10 } = options;
    
    // Build where clause
    const where: any = {};
    
    if (status) {
      where.status = status;
    }
    
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [startDate, endDate],
      };
    } else if (startDate) {
      where.createdAt = {
        [Op.gte]: startDate,
      };
    } else if (endDate) {
      where.createdAt = {
        [Op.lte]: endDate,
      };
    }
    
    // Include options
    const include: any[] = [
      {
        model: RecipientAddressModel,
        as: 'recipientAddress',
      },
    ];
    
    // If userId is provided, filter by wallet's userId
    if (userId) {
      include.push({
        model: WalletModel,
        as: 'wallet',
        where: { userId },
      });
    } else {
      include.push({
        model: WalletModel,
        as: 'wallet',
      });
    }
    
    // Calculate offset
    const offset = (page - 1) * limit;
    
    // Execute query
    const { count, rows } = await WithdrawalAttemptModel.findAndCountAll({
      where,
      include,
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      distinct: true,
    });
    
    return {
      withdrawals: rows,
      total: count,
    };
  }

  /**
   * Create a new withdrawal attempt
   * @param withdrawalData Withdrawal attempt creation data
   * @returns Created withdrawal attempt
   */
  async create(withdrawalData: WithdrawalAttemptCreationAttributes): Promise<WithdrawalAttempt> {
    // Create withdrawal attempt
    const withdrawal = await WithdrawalAttemptModel.create({
      walletId: withdrawalData.walletId,
      recipientAddressId: withdrawalData.recipientAddressId,
      amount: withdrawalData.amount,
      status: WithdrawalStatus.PENDING,
      scheduledTime: withdrawalData.scheduledTime,
    });
    
    // Return withdrawal attempt with related data
    return await this.findById(withdrawal.id) as WithdrawalAttempt;
  }

  /**
   * Update a withdrawal attempt status
   * @param id Withdrawal attempt ID
   * @param status New status
   * @param resultMessage Optional result message
   * @returns Updated withdrawal attempt or null if not found
   */
  async updateStatus(
    id: number,
    status: WithdrawalStatus,
    resultMessage?: string
  ): Promise<WithdrawalAttempt | null> {
    // Find withdrawal attempt
    const withdrawal = await WithdrawalAttemptModel.findByPk(id);
    
    if (!withdrawal) {
      return null;
    }
    
    // Update status
    withdrawal.status = status;
    
    // Update timestamps based on status
    if (status === WithdrawalStatus.IN_PROGRESS && !withdrawal.startTime) {
      withdrawal.startTime = new Date();
    }
    
    if (
      (status === WithdrawalStatus.COMPLETED ||
        status === WithdrawalStatus.FAILED ||
        status === WithdrawalStatus.CANCELLED) &&
      !withdrawal.endTime
    ) {
      withdrawal.endTime = new Date();
    }
    
    // Update result message if provided
    if (resultMessage) {
      withdrawal.resultMessage = resultMessage;
    }
    
    await withdrawal.save();
    
    // Return updated withdrawal attempt with related data
    return await this.findById(id);
  }

  /**
   * Find pending withdrawals scheduled for execution
   * @param maxTimeToRelease Maximum time in milliseconds before scheduled time
   * @returns List of withdrawal attempts ready for execution
   */
  async findPendingScheduled(maxTimeToRelease: number = 1800000): Promise<WithdrawalAttempt[]> {
    const now = new Date();
    const maxTime = new Date(now.getTime() + maxTimeToRelease);
    
    return await WithdrawalAttemptModel.findAll({
      where: {
        status: WithdrawalStatus.SCHEDULED,
        scheduledTime: {
          [Op.lte]: maxTime,
          [Op.gt]: now,
        },
      },
      include: [
        {
          model: WalletModel,
          as: 'wallet',
        },
        {
          model: RecipientAddressModel,
          as: 'recipientAddress',
        },
      ],
      order: [['scheduledTime', 'ASC']],
    });
  }

  /**
   * Cancel a withdrawal attempt
   * @param id Withdrawal attempt ID
   * @returns Updated withdrawal attempt or null if not found or already completed
   */
  async cancel(id: number): Promise<WithdrawalAttempt | null> {
    // Find withdrawal attempt
    const withdrawal = await WithdrawalAttemptModel.findByPk(id);
    
    if (!withdrawal) {
      return null;
    }
    
    // Check if withdrawal can be cancelled
    if (
      withdrawal.status === WithdrawalStatus.COMPLETED ||
      withdrawal.status === WithdrawalStatus.FAILED
    ) {
      return null;
    }
    
    // Update status
    withdrawal.status = WithdrawalStatus.CANCELLED;
    withdrawal.endTime = new Date();
    withdrawal.resultMessage = 'Cancelled by user';
    
    await withdrawal.save();
    
    // Return updated withdrawal attempt with related data
    return await this.findById(id);
  }
}

export default new WithdrawalRepository();
