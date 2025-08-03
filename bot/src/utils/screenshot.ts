import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import config from '../config';
import logger from './logger';
import { OperationResult } from '../types';

// Ensure screenshots directory exists
const screenshotsDir = config.screenshot.directory;
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

/**
 * Takes a screenshot and saves it to the configured directory
 * @param driver WebdriverIO driver instance
 * @param name Optional name prefix for the screenshot
 * @returns Path to the saved screenshot
 */
export async function takeScreenshot(driver: any, name?: string): Promise<string> {
  try {
    if (!config.screenshot.enabled) {
      return '';
    }

    // Generate filename with timestamp and optional name
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${name ? `${name}_` : ''}${timestamp}_${uuidv4().substring(0, 8)}.png`;
    const filePath = path.join(screenshotsDir, filename);

    // Take screenshot
    const screenshot = await driver.takeScreenshot();
    
    // Save to file
    fs.writeFileSync(filePath, Buffer.from(screenshot, 'base64'));
    
    logger.info(`Screenshot saved: ${filePath}`);
    return filePath;
  } catch (error) {
    logger.error('Failed to take screenshot', error as Error);
    return '';
  }
}

/**
 * Captures a screenshot on error if configured to do so
 * @param driver WebdriverIO driver instance
 * @param error The error that occurred
 * @param operation Name of the operation that failed
 * @returns Path to the saved screenshot or empty string
 */
export async function captureErrorScreenshot(driver: any, error: Error, operation: string): Promise<string> {
  if (config.screenshot.onError) {
    return await takeScreenshot(driver, `error_${operation}`);
  }
  return '';
}

/**
 * Creates a standardized operation result object
 * @param success Whether the operation was successful
 * @param message Result message
 * @param error Optional error object
 * @param screenshotPath Optional path to a screenshot
 * @returns Standardized operation result
 */
export function createOperationResult(
  success: boolean,
  message: string,
  error?: Error,
  screenshotPath?: string
): OperationResult {
  return {
    success,
    message,
    timestamp: new Date(),
    error,
    screenshotPath
  };
}

export default {
  takeScreenshot,
  captureErrorScreenshot,
  createOperationResult
};
