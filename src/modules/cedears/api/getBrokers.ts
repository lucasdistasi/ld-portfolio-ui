import { cedearsBalanceTrackerApi } from './client.ts';
import type { BrokerResponse } from '../types/responses/brokerResponse.ts';
import { ApiError } from '@/shared/errors/ApiError.ts';

export const getBrokers = async (): Promise<BrokerResponse[]> => {
  const response = await cedearsBalanceTrackerApi.get<BrokerResponse[]>('/v1/brokers');

  if (response.status === 204 || !response.data) {
    return [];
  }

  if (!Array.isArray(response.data)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
