import { SetMetadata } from '@nestjs/common';

export const HANDLE_ERRORS_KEY = 'handle_errors';
export const HandleErrors = (handle: boolean = true) => SetMetadata(HANDLE_ERRORS_KEY, handle);
