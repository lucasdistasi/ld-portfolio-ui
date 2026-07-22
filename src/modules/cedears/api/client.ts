import { createApiClient } from '@/shared/api/createApiClient';
import { env } from '@/shared/config/env';

export const cedearsBalanceTrackerApi = createApiClient(env.api.cedearsBalanceTrackerApiBaseUrl);
