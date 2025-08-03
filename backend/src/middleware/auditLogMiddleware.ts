import { Request, Response, NextFunction } from 'express';
import { AuditLogService } from '../services';
import { LogLevel } from '../types';
import logger from '../utils/logger';

/**
 * Audit logging middleware
 * Logs API requests and responses
 */
export const auditLogMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Get original send function
  const originalSend = res.send;
  
  // Get request start time
  const startTime = Date.now();
  
  // Get request details
  const requestDetails = {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    userId: (req as any).user?.userId,
  };
  
  // Log request
  logger.info(`API Request: ${req.method} ${req.originalUrl}`, requestDetails);
  
  // Override send function to log response
  res.send = function (body) {
    // Get response time
    const responseTime = Date.now() - startTime;
    
    // Get response details
    const responseDetails = {
      statusCode: res.statusCode,
      responseTime,
      userId: (req as any).user?.userId,
    };
    
    // Determine log level based on status code
    let level = LogLevel.INFO;
    if (res.statusCode >= 400 && res.statusCode < 500) {
      level = LogLevel.WARN;
    } else if (res.statusCode >= 500) {
      level = LogLevel.ERROR;
    }
    
    // Log to file
    logger.log({
      level: level.toLowerCase(),
      message: `API Response: ${req.method} ${req.originalUrl} ${res.statusCode}`,
      ...responseDetails,
    });
    
    // Log to database if authenticated user
    if ((req as any).user?.userId) {
      AuditLogService.createLog({
        level,
        source: 'API',
        message: `${req.method} ${req.originalUrl} ${res.statusCode}`,
        userId: (req as any).user.userId,
        metadata: {
          request: requestDetails,
          response: {
            statusCode: res.statusCode,
            responseTime,
          },
        },
      }).catch(err => {
        logger.error('Failed to create audit log', err);
      });
    }
    
    // Call original send
    return originalSend.call(this, body);
  };
  
  next();
};

/**
 * Error logging middleware
 * Logs API errors
 */
export const errorLogMiddleware = (err: Error, req: Request, res: Response, next: NextFunction) => {
  // Log error to file
  logger.error(`API Error: ${req.method} ${req.originalUrl}`, {
    error: {
      message: err.message,
      stack: err.stack,
    },
    request: {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: (req as any).user?.userId,
    },
  });
  
  // Log to database if authenticated user
  if ((req as any).user?.userId) {
    AuditLogService.logError(
      'API',
      `Error in ${req.method} ${req.originalUrl}: ${err.message}`,
      (req as any).user.userId,
      undefined,
      err
    ).catch(logErr => {
      logger.error('Failed to create error audit log', logErr);
    });
  }
  
  // Send error response
  res.status(500).json({
    success: false,
    error: 'Server error',
    message: err.message,
  });
};
