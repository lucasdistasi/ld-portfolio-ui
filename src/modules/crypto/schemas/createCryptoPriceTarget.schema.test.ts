import { describe, expect, it } from 'vitest';
import { createCryptoPriceTargetSchema } from './createCryptoPriceTarget.schema.ts';

describe('createCryptoPriceTargetSchema', () => {
  it('accepts valid identifiers and a positive USD target price', () => {
    expect(
      createCryptoPriceTargetSchema.safeParse({
        coinGeckoId: ' bitcoin ',
        coinMarketCapId: ' 1 ',
        targetPrice: ' 100000.00 ',
      }),
    ).toMatchObject({
      success: true,
      data: {
        coinGeckoId: 'bitcoin',
        coinMarketCapId: '1',
      },
    });
  });

  it.each(['', 'abc', '1.5', '0'])('rejects invalid CoinMarketCap ID: %s', (coinMarketCapId) => {
    expect(
      createCryptoPriceTargetSchema.safeParse({
        coinGeckoId: 'bitcoin',
        coinMarketCapId,
        targetPrice: '100000',
      }).success,
    ).toBe(false);
  });

  it('rejects a CoinMarketCap ID that cannot be represented safely as a JSON number', () => {
    expect(
      createCryptoPriceTargetSchema.safeParse({
        coinGeckoId: 'bitcoin',
        coinMarketCapId: '9007199254740992',
        targetPrice: '100000',
      }).success,
    ).toBe(false);
  });

  it('rejects a missing or overlong CoinGecko ID', () => {
    expect(
      createCryptoPriceTargetSchema.safeParse({
        coinGeckoId: ' ',
        coinMarketCapId: '1',
        targetPrice: '100000',
      }).success,
    ).toBe(false);
    expect(
      createCryptoPriceTargetSchema.safeParse({
        coinGeckoId: 'a'.repeat(256),
        coinMarketCapId: '1',
        targetPrice: '100000',
      }).success,
    ).toBe(false);
  });

  it('rejects a non-positive target price', () => {
    expect(
      createCryptoPriceTargetSchema.safeParse({
        coinGeckoId: 'bitcoin',
        coinMarketCapId: '1',
        targetPrice: '0',
      }).success,
    ).toBe(false);
  });
});
