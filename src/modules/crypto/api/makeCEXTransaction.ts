import type { CryptoTransactionRequest } from '../types/requests/cryptoTransactionRequest.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const makeCEXTransaction = async (request: CryptoTransactionRequest, idempotencyKey: string): Promise<void> => {
  await cryptoBalanceTrackerApi.post('/v1/cryptos/transactions', request, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
};
