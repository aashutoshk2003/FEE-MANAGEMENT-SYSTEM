import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  HttpCode, 
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe,
  UseInterceptors,
  Logger
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Role } from '../enums/role.enum';
import { ResponseInterceptor } from '../interceptors/response.interceptor';
import { ErrorHandlerInterceptor } from '../guards/error-handler.guard';

export abstract class BaseController {
  protected readonly logger = new Logger(BaseController.name);

  public async handleOperation<T>(
    operation: () => Promise<T>,
    successMessage: string,
    includeData: boolean = true
  ) {
    try {
      const data = await operation();
      return {
        success: true,
        message: successMessage,
        ...(includeData && { data }),
      };
    } catch (error) {
      this.logger.error(`Operation failed: ${successMessage}`, error.stack);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      return {
        success: false,
        message,
      };
    }
  }

  public async handleDelete(operation: () => Promise<void>, successMessage: string) {
    try {
      await operation();
      return {
        success: true,
        message: successMessage,
      };
    } catch (error) {
      this.logger.error(`Delete operation failed: ${successMessage}`, error.stack);
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      return {
        success: false,
        message,
      };
    }
  }
}

export function createController(path: string, additionalDecorators: ClassDecorator[] = []): typeof BaseController {
  @Controller(path)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @UseInterceptors(ResponseInterceptor, ErrorHandlerInterceptor)
  @Roles(Role.ADMIN)
  class BaseControllerClass extends BaseController {
    constructor() {
      super();
    }
  }

  additionalDecorators.forEach((decorator: ClassDecorator) => {
    decorator(BaseControllerClass);
  });

  return BaseControllerClass;
}
