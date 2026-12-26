import { beforeEach, describe, expect, it } from 'vitest';
import { getBrokers } from '@/modules/cedears/api/getBrokers';
import { postBroker } from '@/modules/cedears/api/postBroker';
import { postTransaction } from '@/modules/cedears/api/postTransaction';
import type { TransactionRequest } from '@/modules/cedears/types/requests/transactionRequest';
import { server } from '@/test/server';
import { cedearHandlers } from './cedears';

describe('CEDEAR mock handlers', () => {
  beforeEach(() => {
    server.use(...cedearHandlers);
  });

  it('returns a created broker without persisting it in the mock list', async () => {
    const originalBrokers = await getBrokers();

    const createdBroker = await postBroker({ name: 'Temporary Broker' });

    expect(createdBroker.name).toBe('Temporary Broker');
    expect(typeof createdBroker.id).toBe('string');
    expect(await getBrokers()).toEqual(originalBrokers);
  });

  it('accepts a CEDEAR transaction without persisting transaction data', async () => {
    const request = {
      ticker: 'SPY',
      quantity: 2,
      type: 'BUY',
      subtotal: 100,
      taxes: {},
      brokerId: 'broker-1',
      date: '2026-12-26T12:00',
    } satisfies TransactionRequest;

    await expect(postTransaction(request, 'mock-idempotency-key')).resolves.toBeUndefined();
  });
});
