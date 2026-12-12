import { describe, expect, it } from 'vitest';
import {
  cryptoBitcoinDetails,
  cryptoBalanceDistribution,
  cryptoPlatformDistribution,
} from '@/modules/mocks/data/crypto';
import {
  toCryptoDetailsPlatformDistributionEntries,
  toCryptoDistributionEntries,
  toPlatformDistributionEntries,
} from './distributionAdapters';

describe('crypto distribution adapters', () => {
  it('preserves the crypto distribution labels and supplied aggregate', () => {
    const entries = toCryptoDistributionEntries(cryptoBalanceDistribution);

    expect(entries).toHaveLength(11);
    expect(entries[0]).toMatchObject({
      id: 'bitcoin',
      name: 'Bitcoin',
      ticker: 'BTC',
      value: 40,
      balanceUsd: '8000.00',
    });
    expect(entries.at(-1)).toMatchObject({
      name: 'Others',
      aggregateCount: 4,
      value: 7.5,
      balanceUsd: '1500.00',
    });
  });

  it('preserves the platform distribution aggregate', () => {
    const entries = toPlatformDistributionEntries(cryptoPlatformDistribution);

    expect(entries).toHaveLength(11);
    expect(entries.at(-1)).toMatchObject({
      name: 'Others',
      aggregateCount: 4,
      value: 9,
      balanceUsd: '1800.00',
    });
  });

  it('uses only the leading crypto detail platforms and the supplied aggregate', () => {
    const entries = toCryptoDetailsPlatformDistributionEntries(cryptoBitcoinDetails);

    expect(entries).toHaveLength(11);
    expect(entries.map(({ name }) => name)).toEqual([
      ...cryptoBitcoinDetails.platforms.slice(0, 10).map(({ platformName }) => platformName),
      'Others',
    ]);
    expect(entries.at(-1)).toMatchObject({
      name: 'Others',
      aggregateCount: 2,
      value: 5,
      balanceUsd: '500.00',
    });
  });
});
