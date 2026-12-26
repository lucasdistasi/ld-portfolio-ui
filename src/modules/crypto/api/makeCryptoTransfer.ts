import type { CryptoTransferRequest } from '../types/requests/cryptoTransferRequest.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const makeCryptoTransfer = async (request: CryptoTransferRequest, idempotencyKey: string): Promise<void> => {
  await cryptoBalanceTrackerApi.post('/v1/cryptos/transfers', request, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
};
