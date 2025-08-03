import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'pi_network_bot',
  dialect: 'mysql',
  logging: process.env.DB_LOGGING === 'true' ? console.log : false,
  pool: {
    max: parseInt(process.env.DB_POOL_MAX || '5', 10),
    min: parseInt(process.env.DB_POOL_MIN || '0', 10),
    acquire: parseInt(process.env.DB_POOL_ACQUIRE || '30000', 10),
    idle: parseInt(process.env.DB_POOL_IDLE || '10000', 10),
  },
};

// Server configuration
const serverConfig = {
  port: parseInt(process.env.PORT || '3001', 10),
  env: process.env.NODE_ENV || 'development',
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

// Authentication configuration
const authConfig = {
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret-key',
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
  saltRounds: parseInt(process.env.SALT_ROUNDS || '10', 10),
};

// Encryption configuration for wallet passphrases
const encryptionConfig = {
  algorithm: 'aes-256-cbc',
  key: process.env.ENCRYPTION_KEY || 'your-32-byte-encryption-key-here',
};

// Bot configuration
const botConfig = {
  scriptPath: process.env.BOT_SCRIPT_PATH || path.join(__dirname, '../../..', 'bot/dist/index.js'),
  logDir: process.env.BOT_LOG_DIR || path.join(__dirname, '../../..', 'bot/logs'),
  screenshotDir: process.env.BOT_SCREENSHOT_DIR || path.join(__dirname, '../../..', 'bot/screenshots'),
};

// Logging configuration
const loggingConfig = {
  level: process.env.LOG_LEVEL || 'info',
  directory: process.env.LOG_DIRECTORY || path.join(__dirname, '../../logs'),
};
const wallet = {
    passphraseKey: 'your-hex-encoded-32-byte-key-here', // Replace with your actual key
  }

// Event system configuration
const eventConfig = {
  releaseCheckInterval: parseInt(process.env.RELEASE_CHECK_INTERVAL || '300000', 10), // 5 minutes
  preparationTimeBeforeRelease: parseInt(process.env.PREPARATION_TIME_BEFORE_RELEASE || '1800000', 10), // 30 minutes
};

export default {
  db: dbConfig,
  server: serverConfig,
  auth: authConfig,
  encryption: encryptionConfig,
  bot: botConfig,
  logging: loggingConfig,
  events: eventConfig,
  wallet: wallet,
};
