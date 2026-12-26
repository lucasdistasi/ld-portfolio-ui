import type { BrokerRequest } from '../types/requests/brokerRequest.ts';
import type { BrokerResponse } from '../types/responses/brokerResponse.ts';
import { cedearsBalanceTrackerApi } from './client.ts';

interface UpdateBrokerParams {
  brokerId: string;
  broker: BrokerRequest;
}

export const putBroker = async ({ brokerId, broker }: UpdateBrokerParams): Promise<BrokerResponse> => {
  const response = await cedearsBalanceTrackerApi.put<BrokerResponse>(
    `/v1/brokers/${encodeURIComponent(brokerId)}`,
    broker,
  );
  return response.data;
};
