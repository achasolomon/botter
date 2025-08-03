/**
 * Core types for the Pi Network Bot Backend
 */

// User types
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  roles?: { name: RoleName }[];
}

export interface UserCreationAttributes {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

// Role types
export interface Role {
  id: number;
  name: string;
  description: string;
}

export enum RoleName {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  OPERATOR = 'OPERATOR'
}
export interface UserRole {
  id: number;
  userId: number;
  roleId: number;
}

// Wallet types
export interface Wallet {
  id: number;
  userId: number;
  name: string;
  encryptedPassphrase: Buffer;
  passphraseIv: Buffer;
  createdAt: Date;
  updatedAt: Date;
}

export interface WalletCreationAttributes {
  userId: number;
  name: string;
  passphrase: string;
}

// Recipient address types
export interface RecipientAddress {
  id: number;
  walletId: number;
  address: string;
  label: string;
  isDefault: boolean;
  createdAt: Date;
}

export interface RecipientAddressCreationAttributes {
  walletId: number;
  address: string;
  label: string;
  isDefault?: boolean;
}

// Withdrawal attempt types
export interface WithdrawalAttempt {
  id: number;
  walletId: number;
  recipientAddressId: number;
  amount: number;
  status: WithdrawalStatus;
  scheduledTime?: Date;
  startTime?: Date;
  endTime?: Date;
  resultMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum WithdrawalStatus {
  PENDING = 'PENDING',
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export interface WithdrawalAttemptCreationAttributes {
  walletId: number;
  recipientAddressId: number;
  amount: number;
  scheduledTime?: Date;
}

// Audit log types
export interface AuditLog {
  id: number;
  userId?: number;
  withdrawalAttemptId?: number;
  level: LogLevel;
  source: string;
  message: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR'
}

export interface AuditLogCreationAttributes {
  userId?: number;
  withdrawalAttemptId?: number;
  level: LogLevel;
  source: string;
  message: string;
  metadata?: Record<string, any>;
}

// DTO types for Audit Log operations
export interface CreateLogDto {
  userId?: number;
  withdrawalAttemptId?: number;
  level: LogLevel;
  source: string;
  message: string;
  metadata?: Record<string, any>;
}

export interface FindLogsQueryDto {
  userId?: number;
  action?: string;
  entity?: string;
  entityId?: number;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// Authentication types
export interface AuthTokenPayload {
  userId: number;
  email: string;
  roles: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    roles: string[];
  };
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Event types
export enum EventType {
  WITHDRAWAL_SCHEDULED = 'WITHDRAWAL_SCHEDULED',
  WITHDRAWAL_STARTED = 'WITHDRAWAL_STARTED',
  WITHDRAWAL_COMPLETED = 'WITHDRAWAL_COMPLETED',
  WITHDRAWAL_FAILED = 'WITHDRAWAL_FAILED',
  COIN_RELEASE_IMMINENT = 'COIN_RELEASE_IMMINENT',
  USER_CREATED = 'USER_CREATED',
  USER_UPDATED = 'USER_UPDATED',
  USER_DELETED = 'USER_DELETED',
  WALLET_CREATED = 'WALLET_CREATED',
  WALLET_UPDATED = 'WALLET_UPDATED',
  WALLET_DELETED = 'WALLET_DELETED'
}

export interface Event {
  type: EventType;
  payload: any;
  timestamp: Date;
}