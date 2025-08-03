import { BotStatus, OperationResult, WalletCredentials } from '../types';

/**
 * Utility for retrying operations with configurable attempts and delay
 * @param operation The operation function to retry
 * @param maxAttempts Maximum number of retry attempts
 * @param delayMs Delay between attempts in milliseconds
 * @returns Result of the operation
 */
export async function retry<T>(
  operation: () => Promise<T>,
  maxAttempts: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: Error | undefined;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }
  
  throw lastError || new Error('Operation failed after retries');
}

/**
 * Creates a wrapper function that retries the original function on failure
 * @param fn The function to wrap with retry logic
 * @param maxAttempts Maximum number of retry attempts
 * @param delayMs Delay between attempts in milliseconds
 * @returns Wrapped function with retry logic
 */
export function withRetry<T extends (...args: any[]) => Promise<OperationResult>>(
  fn: T,
  maxAttempts: number = 3,
  delayMs: number = 1000
): T {
  return (async (...args: Parameters<T>): Promise<OperationResult> => {
    let lastResult: OperationResult | undefined;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const result = await fn(...args);
      
      if (result.success) {
        return result;
      }
      
      lastResult = result;
      
      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
    
    return lastResult || {
      success: false,
      message: 'Operation failed after retries with no result',
      timestamp: new Date()
    };
  }) as T;
}
