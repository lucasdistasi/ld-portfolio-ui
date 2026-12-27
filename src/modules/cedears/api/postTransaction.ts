import { cedearsBalanceTrackerApi } from './client.ts';
import type { TransactionRequest } from '../types/requests/transactionRequest.ts';

export const postTransaction = async (data: TransactionRequest, idempotencyKey: string): Promise<void> => {
  await cedearsBalanceTrackerApi.post('/v1/transactions', data, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
    // TEMPORARY: keep the mock submit alive until its manual one-minute delay finishes.
    timeout: import.meta.env.MODE === 'mock' ? 70_000 : 30_000,
  });
};
