import { SetMetadata } from '@nestjs/common';

export const SERVICE_NAME_KEY = 'service_name';
export const ServiceName = (name: string) => SetMetadata(SERVICE_NAME_KEY, name);
