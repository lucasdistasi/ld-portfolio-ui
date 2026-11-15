import { cedearsBalanceTrackerApi } from './client.ts';
import type { BrokerBalanceResponse } from '../types/responses/brokerBalanceResponse.ts';

export const getBrokersDistribution = async (): Promise<BrokerBalanceResponse[] | null> => {
  const response = await cedearsBalanceTrackerApi.get<BrokerBalanceResponse[]>('/v1/insights/brokers');

  if (response.status === 204 || !response.data) {
    return null;
  }

  return response.data;
};
