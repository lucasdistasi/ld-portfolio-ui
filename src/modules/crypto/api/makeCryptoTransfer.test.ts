import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { env } from '@/shared/config/env';
import { server } from '@/test/server';
import type { CryptoTransferRequest } from '../types/requests/cryptoTransferRequest';
import { makeCryptoTransfer } from './makeCryptoTransfer';

const TRANSFER_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/cryptos/transfers`;

describe('makeCryptoTransfer', () => {
  it('posts the transfer request with its idempotency key', async () => {
    const requestBody: CryptoTransferRequest = {
      holdingId: 'holding-id',
      targetPlatformId: 'destination-platform-id',
      quantityToTransfer: '0.25',
      sendFullQuantity: true,
      fee: {
        amount: '0.001',
        asset: {
          coingeckoId: 'bitcoin',
          coinMarketCapId: 1,
        },
      },
    };
    const idempotencyKey = 'transfer-idempotency-key';
    let receivedBody: unknown;
    let receivedIdempotencyKey: string | null = null;

    server.use(
      http.post(TRANSFER_URL, async ({ request }) => {
        receivedBody = await request.json();
        receivedIdempotencyKey = request.headers.get('Idempotency-Key');
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await makeCryptoTransfer(requestBody, idempotencyKey);

    expect(receivedBody).toEqual(requestBody);
    expect(receivedIdempotencyKey).toBe(idempotencyKey);
  });
});
