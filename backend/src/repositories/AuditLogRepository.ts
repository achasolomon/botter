import { Op } from "sequelize";
import AuditLog from "../models/AuditLog";
import { CreateLogDto, FindLogsQueryDto, LogLevel, AuditLogCreationAttributes } from "../types";
import logger from "../utils/logger";

/**
 * Repository for handling database operations related to Audit Logs.
 */
export class AuditLogRepository {
  /**
   * Creates a new audit log entry.
   * @param createLogDto - Data Transfer Object containing log details.
   * @returns The created AuditLog instance.
   */
  async createLog(createLogDto: CreateLogDto): Promise<AuditLog> {
    try {
      logger.debug(`Creating audit log entry: ${JSON.stringify(createLogDto)}`);
      const auditLog = await AuditLog.create(createLogDto);
      logger.info(`Audit log created with ID: ${auditLog.id}`);
      return auditLog;
    } catch (error) {
      logger.error("Error creating audit log entry", error as Error);
      throw new Error(`Database error creating audit log: ${(error as Error).message}`);
    }
  }

  /**
   * Creates a new audit log entry (alias for service compatibility).
   * @param logData - Audit log creation data.
   * @returns The created AuditLog instance.
   */
  async create(logData: AuditLogCreationAttributes): Promise<AuditLog> {
    return this.createLog(logData as CreateLogDto);
  }

  /**
   * Finds audit log entries based on query parameters.
   * Supports filtering by user ID, action, entity, entity ID, and date range.
   * Supports pagination.
   * @param query - Query parameters for filtering and pagination.
   * @returns An object containing the list of logs and the total count.
   */
  async findLogs(query: FindLogsQueryDto): Promise<{ rows: AuditLog[]; count: number }> {
    const { userId, action, entity, entityId, startDate, endDate, limit = 10, offset = 0, sortBy = "timestamp", sortOrder = "DESC" } = query;
    const whereClause: any = {};

    if (userId) {
      whereClause.userId = userId;
    }
    if (action) {
      whereClause.action = action;
    }
    if (entity) {
      whereClause.entity = entity;
    }
    if (entityId) {
      whereClause.entityId = entityId;
    }
    if (startDate && endDate) {
      whereClause.timestamp = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    } else if (startDate) {
      whereClause.timestamp = {
        [Op.gte]: new Date(startDate),
      };
    } else if (endDate) {
      whereClause.timestamp = {
        [Op.lte]: new Date(endDate),
      };
    }

    try {
      logger.debug(`Finding audit logs with query: ${JSON.stringify(query)}`);
      const result = await AuditLog.findAndCountAll({
        where: whereClause,
        limit: parseInt(limit as unknown as string, 10),
        offset: parseInt(offset as unknown as string, 10),
        order: [[sortBy, sortOrder]],
        // Include associated User if needed (optional, based on requirements)
        // include: [{ model: User, attributes: ["id", "username"] }]
      });
      logger.info(`Found ${result.count} audit logs matching query.`);
      return result;
    } catch (error) {
      logger.error("Error finding audit logs", error as Error);
      throw new Error(`Database error finding audit logs: ${(error as Error).message}`);
    }
  }

  /**
   * Finds audit logs by user ID.
   * @param userId - User ID to search for.
   * @param options - Search options including level, date range, and pagination.
   * @returns Object containing logs array and total count.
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
    const { level, startDate, endDate, page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;

    const whereClause: any = { userId };
    if (level) {
      whereClause.level = level;
    }
    if (startDate && endDate) {
      whereClause.timestamp = {
        [Op.between]: [startDate, endDate],
      };
    } else if (startDate) {
      whereClause.timestamp = {
        [Op.gte]: startDate,
      };
    } else if (endDate) {
      whereClause.timestamp = {
        [Op.lte]: endDate,
      };
    }

    try {
      const result = await AuditLog.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['timestamp', 'DESC']],
      });

      return {
        logs: result.rows,
        total: result.count,
      };
    } catch (error) {
      logger.error(`Error finding audit logs by user ID: ${userId}`, error as Error);
      throw new Error(`Database error finding audit logs by user ID: ${(error as Error).message}`);
    }
  }

  /**
   * Finds audit logs by withdrawal attempt ID.
   * @param withdrawalAttemptId - Withdrawal attempt ID to search for.
   * @param options - Search options including level and pagination.
   * @returns Object containing logs array and total count.
   */
  async findByWithdrawalAttemptId(
    withdrawalAttemptId: number,
    options: {
      level?: LogLevel;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ logs: AuditLog[]; total: number }> {
    const { level, page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;

    const whereClause: any = { withdrawalAttemptId };
    if (level) {
      whereClause.level = level;
    }

    try {
      const result = await AuditLog.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['timestamp', 'DESC']],
      });

      return {
        logs: result.rows,
        total: result.count,
      };
    } catch (error) {
      logger.error(`Error finding audit logs by withdrawal attempt ID: ${withdrawalAttemptId}`, error as Error);
      throw new Error(`Database error finding audit logs by withdrawal attempt ID: ${(error as Error).message}`);
    }
  }

  /**
   * Finds all audit logs with optional filtering and pagination.
   * @param options - Search options including level, source, date range, and pagination.
   * @returns Object containing logs array and total count.
   */
  async findAll(options: {
    level?: LogLevel;
    source?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  } = {}): Promise<{ logs: AuditLog[]; total: number }> {
    const { level, source, startDate, endDate, page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;

    const whereClause: any = {};
    if (level) {
      whereClause.level = level;
    }
    if (source) {
      whereClause.source = source;
    }
    if (startDate && endDate) {
      whereClause.timestamp = {
        [Op.between]: [startDate, endDate],
      };
    } else if (startDate) {
      whereClause.timestamp = {
        [Op.gte]: startDate,
      };
    } else if (endDate) {
      whereClause.timestamp = {
        [Op.lte]: endDate,
      };
    }

    try {
      const result = await AuditLog.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['timestamp', 'DESC']],
      });

      return {
        logs: result.rows,
        total: result.count,
      };
    } catch (error) {
      logger.error("Error finding all audit logs", error as Error);
      throw new Error(`Database error finding all audit logs: ${(error as Error).message}`);
    }
  }

  /**
   * Finds a single audit log entry by its ID.
   * @param id - The ID of the audit log entry.
   * @returns The AuditLog instance or null if not found.
   */
  async findLogById(id: string): Promise<AuditLog | null> {
    try {
      logger.debug(`Finding audit log by ID: ${id}`);
      const auditLog = await AuditLog.findByPk(id);
      if (auditLog) {
        logger.info(`Found audit log with ID: ${id}`);
      } else {
        logger.warn(`Audit log with ID: ${id} not found.`);
      }
      return auditLog;
    } catch (error) {
      logger.error(`Error finding audit log by ID: ${id}`, error as Error);
      throw new Error(`Database error finding audit log by ID: ${(error as Error).message}`);
    }
  }
}

export default new AuditLogRepository();