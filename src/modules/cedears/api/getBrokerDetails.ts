import { cedearsBalanceTrackerApi } from './client.ts';
import type { BrokerDetailsResponse } from '../types/responses/brokerDetailsResponse.ts';

export const getBrokerDetails = async (brokerId: string): Promise<BrokerDetailsResponse | null> => {
  const response = await cedearsBalanceTrackerApi.get<BrokerDetailsResponse>(
    `/brokers/${encodeURIComponent(brokerId)}`,
  );

  return response.status === 204 ? null : response.data;
};
