import UserRepository from './UserRepository';
import WalletRepository from './WalletRepository';
import WithdrawalRepository from './WithdrawalRepository';
import { AuditLogModel, RoleModel } from '../models';
import { AuditLog, AuditLogCreationAttributes, LogLevel } from '../types';
import { Op, Sequelize } from 'sequelize';


/**
 * Repository class for AuditLog-related database operations
 */
class AuditLogRepository {
  /**
   * Create a new audit log entry
   * @param logData Audit log creation data
   * @returns Created audit log
   */
  async create(logData: AuditLogCreationAttributes): Promise<AuditLog> {
    return await AuditLogModel.create({
      userId: logData.userId,
      withdrawalAttemptId: logData.withdrawalAttemptId,
      level: logData.level,
      source: logData.source,
      message: logData.message,
      timestamp: new Date(),
      metadata: logData.metadata,
    });
  }

  /**
   * Find audit logs by user ID
   * @param userId User ID
   * @param options Search options
   * @returns List of audit logs
   */
  async findByUserId(
    userId: number,
    options: {
      level?: LogLevel;
      startDate?: Date;
      endDate?: Date;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ logs: AuditLog[]; total: number }> {
    const { level, startDate, endDate, page = 1, limit = 50 } = options;
    
    // Build where clause
    const where: any = { userId };
    
    if (level) {
      where.level = level;
    }
    
    if (startDate && endDate) {
      where.timestamp = {
        [Op.between]: [startDate, endDate],
      };
    } else if (startDate) {
      where.timestamp = {
        [Op.gte]: startDate,
      };
    } else if (endDate) {
      where.timestamp = {
        [Op.lte]: endDate,
      };
    }
    
    // Calculate offset
    const offset = (page - 1) * limit;
    
    // Execute query
    const { count, rows } = await AuditLogModel.findAndCountAll({
      where,
      order: [['timestamp', 'DESC']],
      limit,
      offset,
    });
    
    return {
      logs: rows,
      total: count,
    };
  }

  /**
   * Find audit logs by withdrawal attempt ID
   * @param withdrawalAttemptId Withdrawal attempt ID
   * @param options Search options
   * @returns List of audit logs
   */
  async findByWithdrawalAttemptId(
    withdrawalAttemptId: number,
    options: {
      level?: LogLevel;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ logs: AuditLog[]; total: number }> {
    const { level, page = 1, limit = 50 } = options;
    
    // Build where clause
    const where: any = { withdrawalAttemptId };
    
    if (level) {
      where.level = level;
    }
    
    // Calculate offset
    const offset = (page - 1) * limit;
    
    // Execute query
    const { count, rows } = await AuditLogModel.findAndCountAll({
      where,
      order: [['timestamp', 'DESC']],
      limit,
      offset,
    });
    
    return {
      logs: rows,
      total: count,
    };
  }

  /**
   * Find all audit logs with optional filtering and pagination
   * @param options Search options
   * @returns List of audit logs
   */
  async findAll(options: {
    level?: LogLevel;
    source?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  } = {}): Promise<{ logs: AuditLog[]; total: number }> {
    const { level, source, startDate, endDate, page = 1, limit = 50 } = options;
    
    // Build where clause
    const where: any = {};
    
    if (level) {
      where.level = level;
    }
    
    if (source) {
      where.source = source;
    }
    
    if (startDate && endDate) {
      where.timestamp = {
        [Op.between]: [startDate, endDate],
      };
    } else if (startDate) {
      where.timestamp = {
        [Op.gte]: startDate,
      };
    } else if (endDate) {
      where.timestamp = {
        [Op.lte]: endDate,
      };
    }
    
    // Calculate offset
    const offset = (page - 1) * limit;
    
    // Execute query
    const { count, rows } = await AuditLogModel.findAndCountAll({
      where,
      order: [['timestamp', 'DESC']],
      limit,
      offset,
    });
    
    return {
      logs: rows,
      total: count,
    };
  }
}

// Instantiate AuditLogRepository once
const auditLogRepositoryInstance = new AuditLogRepository();

// Export all repositories
export {
  UserRepository,
  WalletRepository,
  WithdrawalRepository,
  auditLogRepositoryInstance as AuditLogRepository
};

export default {
  UserRepository,
  WalletRepository,
  WithdrawalRepository,
  AuditLogRepository: auditLogRepositoryInstance
};
