import AuditLogRepository  from '../repositories/AuditLogRepository';
import { LogLevel, AuditLogCreationAttributes } from '../types';

/**
 * Service class for audit logging operations
 */
class AuditLogService {
  /**
   * Create a new audit log entry
   * @param logData Audit log creation data
   * @returns Created audit log
   */
  async createLog(logData: AuditLogCreationAttributes): Promise<any> {
    try {
      return await AuditLogRepository.create(logData);
    } catch (error) {
      console.error('Error creating audit log:', error);
      // We don't want to throw errors from logging operations
      // as they should not interrupt the main flow
      return null;
    }
  }

  /**
   * Log an info level message
   * @param source Source of the log
   * @param message Log message
   * @param userId Optional user ID
   * @param withdrawalAttemptId Optional withdrawal attempt ID
   * @param metadata Optional metadata
   * @returns Created audit log
   */
  async logInfo(
    source: string,
    message: string,
    userId?: number,
    withdrawalAttemptId?: number,
    metadata?: Record<string, any>
  ): Promise<any> {
    return this.createLog({
      level: LogLevel.INFO,
      source,
      message,
      userId,
      withdrawalAttemptId,
      metadata,
    });
  }

  /**
   * Log a warning level message
   * @param source Source of the log
   * @param message Log message
   * @param userId Optional user ID
   * @param withdrawalAttemptId Optional withdrawal attempt ID
   * @param metadata Optional metadata
   * @returns Created audit log
   */
  async logWarning(
    source: string,
    message: string,
    userId?: number,
    withdrawalAttemptId?: number,
    metadata?: Record<string, any>
  ): Promise<any> {
    return this.createLog({
      level: LogLevel.WARN,
      source,
      message,
      userId,
      withdrawalAttemptId,
      metadata,
    });
  }

  /**
   * Log an error level message
   * @param source Source of the log
   * @param message Log message
   * @param userId Optional user ID
   * @param withdrawalAttemptId Optional withdrawal attempt ID
   * @param error Optional error object
   * @param metadata Optional metadata
   * @returns Created audit log
   */
  async logError(
    source: string,
    message: string,
    userId?: number,
    withdrawalAttemptId?: number,
    error?: Error,
    metadata?: Record<string, any>
  ): Promise<any> {
    return this.createLog({
      level: LogLevel.ERROR,
      source,
      message,
      userId,
      withdrawalAttemptId,
      metadata: {
        ...metadata,
        error: error ? {
          message: error.message,
          stack: error.stack,
        } : undefined,
      },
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
  ): Promise<{ logs: any[]; total: number }> {
    try {
      return await AuditLogRepository.findByUserId(userId, options);
    } catch (error) {
      throw error;
    }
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
  ): Promise<{ logs: any[]; total: number }> {
    try {
      return await AuditLogRepository.findByWithdrawalAttemptId(withdrawalAttemptId, options);
    } catch (error) {
      throw error;
    }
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
  } = {}): Promise<{ logs: any[]; total: number }> {
    try {
      return await AuditLogRepository.findAll(options);
    } catch (error) {
      throw error;
    }
  }
}

export default new AuditLogService();
