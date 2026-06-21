import { createApiClient } from '@/shared/api/createApiClient';
import { env } from '@/shared/config/env';

export const portfolioBalanceTrackerApi = createApiClient(env.api.portfolioBalanceTrackerApiBaseUrl);
