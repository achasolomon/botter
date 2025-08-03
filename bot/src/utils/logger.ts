import winston from 'winston';
import path from 'path';
import fs from 'fs';
import { LogLevel, LogEntry } from '../types';

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Create Winston logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'pi-bot' },
  transports: [
    // Console transport for development
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    // File transport for production
    new winston.transports.File({ 
      filename: path.join(logsDir, 'error.log'), 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: path.join(logsDir, 'combined.log') 
    }),
  ],
});

// Event emitter for log events
import { EventEmitter } from 'events';
export const logEvents = new EventEmitter();

/**
 * Log a message with the specified level and optional context
 */
export function log(level: LogLevel, message: string, context?: Record<string, any>): LogEntry {
  const entry: LogEntry = {
    level,
    message,
    timestamp: new Date(),
    context,
  };

  // Log using Winston
  logger.log(level.toLowerCase(), message, { ...context });

  // Emit log event
  logEvents.emit('log', entry);

  return entry;
}

/**
 * Convenience methods for different log levels
 */
export const debug = (message: string, context?: Record<string, any>): LogEntry => 
  log(LogLevel.DEBUG, message, context);

export const info = (message: string, context?: Record<string, any>): LogEntry => 
  log(LogLevel.INFO, message, context);

export const warn = (message: string, context?: Record<string, any>): LogEntry => 
  log(LogLevel.WARN, message, context);

export const error = (message: string, error?: Error, context?: Record<string, any>): LogEntry => 
  log(LogLevel.ERROR, message, { ...context, error: error?.message, stack: error?.stack });

export default {
  log,
  debug,
  info,
  warn,
  error,
  logEvents,
};
