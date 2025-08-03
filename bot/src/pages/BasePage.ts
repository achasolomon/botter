import config from "../config";
import { Locator, OperationResult } from "../types";
import logger from "../utils/logger";
import { takeScreenshot, captureErrorScreenshot, createOperationResult } from "../utils/screenshot";
import type { ChainablePromiseElement, ChainablePromiseArray } from "webdriverio/build/types";

/**
 * Base Page Object class that all page objects will extend
 * Provides common functionality for interacting with page elements
 */
export default abstract class BasePage {
  protected driver: WebdriverIO.Browser;
  protected pageUrl?: string;
  protected pageTitle?: string;

  constructor(driver: WebdriverIO.Browser) {
    this.driver = driver;
  }

  /**
   * Checks if the current page is displayed
   * Each page object should implement its own isDisplayed method
   */
  abstract isDisplayed(timeout?: number): Promise<boolean>;

  /**
   * Waits for the page to be displayed
   * @param timeout Timeout in milliseconds
   * @returns Operation result
   */
  async waitForDisplayed(timeout?: number): Promise<OperationResult> {
    const waitTimeout = timeout || config.timeout.pageLoad;
    try {
      logger.info(`Waiting for page to be displayed: ${this.constructor.name}`);
      const isDisplayed = await this.isDisplayed(waitTimeout);

      if (isDisplayed) {
        logger.info(`Page displayed: ${this.constructor.name}`);
        if (config.screenshot.onAction) {
          await takeScreenshot(this.driver, `page_${this.constructor.name}`);
        }
        return createOperationResult(true, `Page ${this.constructor.name} is displayed`);
      } else {
        const screenshotPath = await captureErrorScreenshot(
          this.driver,
          new Error(`Page ${this.constructor.name} not displayed after ${waitTimeout}ms`),
          `wait_${this.constructor.name}`
        );
        return createOperationResult(
          false,
          `Page ${this.constructor.name} not displayed after ${waitTimeout}ms`,
          undefined,
          screenshotPath
        );
      }
    } catch (error) {
      logger.error(`Error waiting for page ${this.constructor.name}`, error as Error);
      const screenshotPath = await captureErrorScreenshot(
        this.driver,
        error as Error,
        `wait_${this.constructor.name}`
      );
      return createOperationResult(
        false,
        `Error waiting for page ${this.constructor.name}: ${(error as Error).message}`,
        error as Error,
        screenshotPath
      );
    }
  }

  /**
   * Finds an element using the provided locator
   * Returns the ChainablePromiseElement directly as per WebdriverIO v8+
   * @param locator Element locator
   * @returns WebdriverIO ChainablePromiseElement
   */
  protected findElement(locator: Locator): ChainablePromiseElement {
    // No need to await here, return the promise chain
    return this.driver.$(this.getSelector(locator));
  }

  /**
   * Finds all elements matching the provided locator
   * Returns the ChainablePromiseArray directly as per WebdriverIO v8+
   * @param locator Element locator
   * @returns WebdriverIO ChainablePromiseArray
   */
  protected findElements(locator: Locator): ChainablePromiseArray {
     // No need to await here, return the promise chain
    return this.driver.$$(this.getSelector(locator));
  }

  /**
   * Clicks on an element
   * @param locator Element locator
   * @param timeout Wait timeout in milliseconds
   * @returns Operation result
   */
  protected async click(locator: Locator, timeout?: number): Promise<OperationResult> {
    const waitTimeout = timeout || config.timeout.action;
    try {
      logger.info(`Clicking element: ${JSON.stringify(locator)}`);
      const element = this.findElement(locator);

      // Wait for the element to exist before interacting
      await element.waitForExist({ timeout: waitTimeout });
      await element.waitForClickable({ timeout: waitTimeout });
      await element.click();

      if (config.screenshot.onAction) {
        await takeScreenshot(this.driver, "after_click");
      }

      return createOperationResult(true, `Clicked element: ${JSON.stringify(locator)}`);
    } catch (error) {
      logger.error(`Error clicking element: ${JSON.stringify(locator)}`, error as Error);
      const screenshotPath = await captureErrorScreenshot(
        this.driver,
        error as Error,
        "click_element"
      );
      // Check if the error indicates element not found
      const message = (error as Error).message.includes("not found") || (error as Error).message.includes("timeout")
        ? `Element not found or timed out: ${JSON.stringify(locator)}`
        : `Error clicking element: ${JSON.stringify(locator)}: ${(error as Error).message}`;

      return createOperationResult(
        false,
        message,
        error as Error,
        screenshotPath
      );
    }
  }

  /**
   * Types text into an input field
   * @param locator Element locator
   * @param text Text to type
   * @param timeout Wait timeout in milliseconds
   * @returns Operation result
   */
  protected async typeText(locator: Locator, text: string, timeout?: number): Promise<OperationResult> {
    const waitTimeout = timeout || config.timeout.action;
    try {
      logger.info(`Typing text into element: ${JSON.stringify(locator)}`);
      const element = this.findElement(locator);

      // Wait for the element to exist and be enabled
      await element.waitForExist({ timeout: waitTimeout });
      await element.waitForEnabled({ timeout: waitTimeout });
      await element.clearValue();
      await element.setValue(text);

      if (config.screenshot.onAction) {
        await takeScreenshot(this.driver, "after_type");
      }

      return createOperationResult(true, `Typed text into element: ${JSON.stringify(locator)}`);
    } catch (error) {
      logger.error(`Error typing text into element: ${JSON.stringify(locator)}`, error as Error);
      const screenshotPath = await captureErrorScreenshot(
        this.driver,
        error as Error,
        "type_text"
      );
       const message = (error as Error).message.includes("not found") || (error as Error).message.includes("timeout")
        ? `Element not found or timed out: ${JSON.stringify(locator)}`
        : `Error typing text into element: ${JSON.stringify(locator)}: ${(error as Error).message}`;

      return createOperationResult(
        false,
        message,
        error as Error,
        screenshotPath
      );
    }
  }

  /**
   * Gets text from an element
   * @param locator Element locator
   * @param timeout Wait timeout in milliseconds
   * @returns Text content or empty string if element not found or error occurs
   */
  protected async getText(locator: Locator, timeout?: number): Promise<string> {
    const waitTimeout = timeout || config.timeout.action;
    try {
      const element = this.findElement(locator);
      await element.waitForExist({ timeout: waitTimeout });
      return await element.getText();
    } catch (error) {
      logger.error(`Error getting text from element: ${JSON.stringify(locator)}`, error as Error);
      return "";
    }
  }

  /**
   * Checks if an element is displayed
   * @param locator Element locator
   * @param timeout Wait timeout in milliseconds
   * @returns True if element is displayed, false otherwise
   */
  protected async isElementDisplayed(locator: Locator, timeout?: number): Promise<boolean> {
    const waitTimeout = timeout || config.timeout.action;
    try {
      const element = this.findElement(locator);
      // Use waitForDisplayed which returns boolean after waiting
      return await element.waitForDisplayed({ timeout: waitTimeout });
    } catch (error) {
      // If waitForDisplayed throws (e.g., element never exists/appears), return false
      logger.debug(`isElementDisplayed check failed for ${JSON.stringify(locator)}: ${(error as Error).message}`);
      return false;
    }
  }

  /**
   * Waits for an element to be displayed
   * @param locator Element locator
   * @param timeout Wait timeout in milliseconds
   * @returns Operation result
   */
  protected async waitForElementDisplayed(locator: Locator, timeout?: number): Promise<OperationResult> {
    const waitTimeout = timeout || config.timeout.action;
    try {
      logger.info(`Waiting for element to be displayed: ${JSON.stringify(locator)}`);
      const element = this.findElement(locator);

      // Wait for the element to be displayed
      await element.waitForDisplayed({ timeout: waitTimeout });

      return createOperationResult(true, `Element displayed: ${JSON.stringify(locator)}`);
    } catch (error) {
      logger.error(`Error waiting for element: ${JSON.stringify(locator)}`, error as Error);
      const screenshotPath = await captureErrorScreenshot(
        this.driver,
        error as Error,
        "wait_element"
      );
      const message = (error as Error).message.includes("not found") || (error as Error).message.includes("timeout")
        ? `Element not found or timed out while waiting for display: ${JSON.stringify(locator)}`
        : `Error waiting for element: ${JSON.stringify(locator)}: ${(error as Error).message}`;

      return createOperationResult(
        false,
        message,
        error as Error,
        screenshotPath
      );
    }
  }

  /**
   * Converts a locator object to a WebdriverIO selector string
   * @param locator Element locator
   * @returns WebdriverIO selector string
   */
  private getSelector(locator: Locator): string {
    switch (locator.strategy) {
      case "id":
        // Appium often uses resource-id for id
        return `//*[@resource-id="${locator.value}"]`; // More reliable XPath for resource-id
      case "class name":
        return `//${locator.value}`;
      case "css selector":
        // CSS selectors might not be reliable in native apps, prefer XPath or accessibility id
        logger.warn("CSS Selector used, might be unreliable in native app context.");
        return locator.value;
      case "xpath":
        return locator.value;
      case "accessibility id":
        return `~${locator.value}`;
      default:
        logger.warn(`Unknown locator strategy: ${locator.strategy}, using value directly.`);
        return locator.value;
    }
  }
}

