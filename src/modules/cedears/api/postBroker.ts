import { cedearsBalanceTrackerApi } from './client.ts';
import type { BrokerResponse } from '../types/responses/brokerResponse.ts';
import type { BrokerRequest } from '../types/requests/brokerRequest.ts';

export const postBroker = async (data: BrokerRequest): Promise<BrokerResponse> => {
  const response = await cedearsBalanceTrackerApi.post<BrokerResponse>('/v1/brokers', data);
  return response.data;
};
