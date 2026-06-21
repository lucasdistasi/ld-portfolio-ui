import { createApiClient } from '@/shared/api/createApiClient';
import { env } from '@/shared/config/env';

export const aurumBalanceTrackerApi = createApiClient(env.api.aurumBalanceTrackerApiBaseUrl);
