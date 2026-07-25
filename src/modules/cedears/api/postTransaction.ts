import { cedearsBalanceTrackerApi } from './client.ts';
import type { TransactionRequest } from '../types/requests/transactionRequest.ts';

export const postTransaction = async (data: TransactionRequest): Promise<void> => {
  await cedearsBalanceTrackerApi.post('/v1/transactions', data);
};
