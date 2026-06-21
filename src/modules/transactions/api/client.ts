import { createApiClient } from '@/shared/api/createApiClient';
import { env } from '@/shared/config/env';

export const transactionServiceApi = createApiClient(env.api.transactionServiceApiBaseUrl);
