import { cedearsBalanceTrackerApi } from './client.ts';
import type { BrokerBalanceResponse } from '../types/responses/brokerBalanceResponse.ts';

export const getBrokersDistribution = async (currency: string): Promise<BrokerBalanceResponse[] | null> => {
  const response = await cedearsBalanceTrackerApi.get<BrokerBalanceResponse[]>('/v1/insights/brokers', {
    params: { currency },
  });

  if (response.status === 204 || !response.data) {
    return null;
  }

  return response.data;
};
