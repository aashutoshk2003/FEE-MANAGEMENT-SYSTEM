import { Logger } from '@nestjs/common';

export abstract class BaseService {
  protected readonly logger: Logger;

  constructor(serviceName: string) {
    this.logger = new Logger(serviceName);
  }

  protected async handleDatabaseOperation<T>(
    operation: () => Promise<T>,
    errorMessage: string
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      this.logger.error(`${errorMessage}: ${error.message}`, error.stack);
      throw error;
    }
  }

  protected logInfo(message: string, context?: unknown): void {
    this.logger.log(message, context);
  }

  protected logError(message: string, error?: unknown, context?: unknown): void {
    this.logger.error(message, error instanceof Error ? error.stack : String(error), context);
  }

  protected logWarning(message: string, context?: unknown): void {
    this.logger.warn(message, context);
  }

  protected logDebug(message: string, context?: unknown): void {
    this.logger.debug(message, context);
  }
}
