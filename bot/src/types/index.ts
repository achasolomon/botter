/**
 * Core types for the Pi Network Bot
 */

// Bot configuration types
export interface AppiumConfig {
  hostname: string;
  port: number;
  path: string;
  logLevel: string;
  capabilities: {
    platformName: string;
    'appium:platformVersion': string;
    'appium:deviceName': string;
    'appium:automationName': string;
    'appium:appPackage': string;
    'appium:appActivity': string;
    'appium:noReset': boolean;
    'appium:fullReset': boolean;
    'appium:autoGrantPermissions': boolean;
  };
}

// Wallet types
export interface WalletCredentials {
  passphrase: string;
  recipientAddress: string;
  amount: number;
}

// Bot operation result types
export interface OperationResult {
  success: boolean;
  message: string;
  timestamp: Date;
  screenshotPath?: string;
  error?: Error;
}

// Element locator types
export interface Locator {
  strategy: 'id' | 'accessibility id' | 'xpath' | 'class name' | 'css selector';
  value: string;
}

// Bot status types
export enum BotStatus {
  IDLE = 'IDLE',
  INITIALIZING = 'INITIALIZING',
  LOGGING_IN = 'LOGGING_IN',
  NAVIGATING = 'NAVIGATING',
  UNLOCKING_WALLET = 'UNLOCKING_WALLET',
  WITHDRAWING = 'WITHDRAWING',
  COMPLETING = 'COMPLETING',
  ERROR = 'ERROR',
  COMPLETED = 'COMPLETED'
}

// Bot event types
export enum BotEventType {
  STATUS_CHANGED = 'STATUS_CHANGED',
  OPERATION_STARTED = 'OPERATION_STARTED',
  OPERATION_COMPLETED = 'OPERATION_COMPLETED',
  OPERATION_FAILED = 'OPERATION_FAILED',
  SCREENSHOT_TAKEN = 'SCREENSHOT_TAKEN',
  LOG_ENTRY = 'LOG_ENTRY'
}

export interface BotEvent {
  type: BotEventType;
  timestamp: Date;
  data: any;
}

// Logger types
export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR'
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
  context?: Record<string, any>;
}
