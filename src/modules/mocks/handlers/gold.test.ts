import { beforeEach, describe, expect, it } from 'vitest';
import { server } from '@/test/server';
import { getGoldItems } from '@/modules/gold/api/getGoldItems';
import { getVaults } from '@/modules/gold/api/getVaults';
import { postGoldItem } from '@/modules/gold/api/postGoldItem';
import { postVault } from '@/modules/gold/api/postVault';
import type { GoldTransactionRequest } from '@/modules/gold/types/requests/goldItemRequest';
import { goldHandlers } from './gold';

describe('gold mock handlers', () => {
  beforeEach(() => {
    server.use(...goldHandlers);
  });

  it('returns a created vault without persisting it in the mock list', async () => {
    const originalVaults = await getVaults();

    const createdVault = await postVault({ name: 'Guest Safe' });

    expect(createdVault.name).toBe('GUEST SAFE');
    expect(typeof createdVault.id).toBe('string');
    expect(await getVaults()).toEqual(originalVaults);
  });

  it('returns a created gold item without persisting it in the mock list', async () => {
    const params = { page: 0, size: 10 };
    const originalItems = await getGoldItems(params);
    const request = {
      grams: 12.5,
      karat: 24,
      arsPrice: 1_250_000.5,
      usdPrice: 1250.5,
      currency: 'USD',
      transactionType: 'BUY',
      date: '2026-12-26',
      description: 'Temporary gold bar',
      type: 'BAR',
      vaultId: '00000000-0000-4000-8000-000000000001',
      supplier: 'Mock supplier',
    } satisfies GoldTransactionRequest;

    const createdItem = await postGoldItem(request, 'mock-idempotency-key');

    expect(createdItem.description).toBe(request.description);
    expect(typeof createdItem.id).toBe('string');
    expect(await getGoldItems(params)).toEqual(originalItems);
  });
});
