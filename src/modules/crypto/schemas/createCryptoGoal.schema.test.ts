import { describe, expect, it } from 'vitest';
import { createCryptoGoalSchema } from './createCryptoGoal.schema';

describe('createCryptoGoalSchema', () => {
  it('accepts valid crypto identifiers and target quantity', () => {
    expect(
      createCryptoGoalSchema.safeParse({
        coinGeckoId: ' bitcoin ',
        coinMarketCapId: ' 1 ',
        targetQuantity: '1.25',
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
      createCryptoGoalSchema.safeParse({
        coinGeckoId: 'bitcoin',
        coinMarketCapId,
        targetQuantity: '1',
      }).success,
    ).toBe(false);
  });

  it('rejects a CoinMarketCap ID that cannot be represented safely as a JSON number', () => {
    const result = createCryptoGoalSchema.safeParse({
      coinGeckoId: 'bitcoin',
      coinMarketCapId: '9007199254740992',
      targetQuantity: '1',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a missing or overlong CoinGecko ID', () => {
    expect(
      createCryptoGoalSchema.safeParse({
        coinGeckoId: ' ',
        coinMarketCapId: '1',
        targetQuantity: '1',
      }).success,
    ).toBe(false);
    expect(
      createCryptoGoalSchema.safeParse({
        coinGeckoId: 'a'.repeat(256),
        coinMarketCapId: '1',
        targetQuantity: '1',
      }).success,
    ).toBe(false);
  });

  it('uses the goal target quantity validation', () => {
    expect(
      createCryptoGoalSchema.safeParse({
        coinGeckoId: 'bitcoin',
        coinMarketCapId: '1',
        targetQuantity: '0',
      }).success,
    ).toBe(false);
  });
});
