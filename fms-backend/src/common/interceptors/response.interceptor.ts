import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response.decorator';

export interface Response<T> {
  success: boolean;
  message: string;
  data?: T;
  count?: number;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const responseMessage = context.switchToHttp().getResponse().req[RESPONSE_MESSAGE_KEY];

    return next.handle().pipe(
      map((data) => {
        if (typeof data === 'object' && data !== null) {
          if (data.success !== undefined) {
            return data;
          }
          
          return {
            success: true,
            message: responseMessage || 'Operation completed successfully',
            data,
          };
        }

        return {
          success: true,
          message: responseMessage || 'Operation completed successfully',
          data,
        };
      }),
    );
  }
}
