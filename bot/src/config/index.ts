import dotenv from 'dotenv';
import path from 'path';
import { AppiumConfig } from '../types';

// Load environment variables
dotenv.config();

// Default Appium configuration
const defaultAppiumConfig: AppiumConfig = {
  hostname: process.env.APPIUM_HOST || '127.0.0.1',
  port: parseInt(process.env.APPIUM_PORT || '4723', 10),
  path: process.env.APPIUM_PATH || '/',
  logLevel: process.env.APPIUM_LOG_LEVEL || 'info',
  capabilities: {
    platformName: 'Android',
    'appium:platformVersion': process.env.ANDROID_VERSION || '11.0',
    'appium:deviceName': process.env.DEVICE_NAME || 'emulator-5554',
    'appium:automationName': 'UiAutomator2',
    'appium:appPackage': process.env.APP_PACKAGE || 'com.pi.browser',
    'appium:appActivity': process.env.APP_ACTIVITY || '.MainActivity',
    'appium:noReset': process.env.NO_RESET === 'true',
    'appium:fullReset': process.env.FULL_RESET === 'true',
    'appium:autoGrantPermissions': true,
  },
};

// Configuration for screenshot storage
const screenshotConfig = {
  enabled: process.env.SCREENSHOTS_ENABLED === 'true',
  directory: process.env.SCREENSHOTS_DIR || path.join(process.cwd(), 'screenshots'),
  onError: process.env.SCREENSHOTS_ON_ERROR === 'true',
  onAction: process.env.SCREENSHOTS_ON_ACTION === 'true',
};

// Timeout configurations
const timeoutConfig = {
  implicit: parseInt(process.env.IMPLICIT_TIMEOUT || '10000', 10),
  pageLoad: parseInt(process.env.PAGE_LOAD_TIMEOUT || '30000', 10),
  script: parseInt(process.env.SCRIPT_TIMEOUT || '30000', 10),
  action: parseInt(process.env.ACTION_TIMEOUT || '15000', 10),
  retry: {
    attempts: parseInt(process.env.RETRY_ATTEMPTS || '3', 10),
    delay: parseInt(process.env.RETRY_DELAY || '1000', 10),
  },
};

// API configuration for communicating with backend
const apiConfig = {
  baseUrl: process.env.API_BASE_URL || 'http://localhost:3001/api/v1',
  timeout: parseInt(process.env.API_TIMEOUT || '5000', 10),
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': process.env.API_KEY || '',
  },
};

// Export all configurations
export default {
  appium: defaultAppiumConfig,
  screenshot: screenshotConfig,
  timeout: timeoutConfig,
  api: apiConfig,
};
