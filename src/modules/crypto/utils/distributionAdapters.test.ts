import { describe, expect, it } from 'vitest';
import {
  cryptoBitcoinDetails,
  cryptoBalanceDistribution,
  cryptoPlatformDetails,
  cryptoPlatformDistribution,
} from '@/modules/mocks/data/crypto';
import {
  toCryptoDetailsPlatformDistributionEntries,
  toCryptoDistributionEntries,
  toPlatformDistributionEntries,
  toPlatformDetailsCryptoDistributionEntries,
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

  it('maps only leading platform cryptos and uses the supplied aggregate without re-aggregating later rows', () => {
    const entries = toPlatformDetailsCryptoDistributionEntries(cryptoPlatformDetails);

    expect(entries).toHaveLength(11);
    expect(entries[0]).toMatchObject({
      id: cryptoPlatformDetails.cryptos[0].holdingId,
      name: 'Bitcoin',
      ticker: 'BTC',
      value: 38.18,
      balanceUsd: '18202.40',
    });
    expect(entries.at(-1)).toMatchObject({
      name: 'Others',
      aggregateCount: 2,
      value: 0.71,
      balanceUsd: '337.00',
    });
    expect(entries.some(({ name }) => name === 'Litecoin' || name === 'Stellar')).toBe(false);
  });

  it('uses the crypto name for the chart label when the symbol is unavailable', () => {
    const cryptoWithoutSymbol = {
      ...cryptoPlatformDetails.cryptos[0],
      name: 'Unlisted Coin',
      symbol: null,
      allocationPercentage: 100,
    };
    const entries = toPlatformDetailsCryptoDistributionEntries({
      ...cryptoPlatformDetails,
      cryptos: [cryptoWithoutSymbol],
      others: null,
    });

    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      name: 'Unlisted Coin',
      value: 100,
      balanceUsd: cryptoWithoutSymbol.balances.usd,
    });
    expect(entries[0]).not.toHaveProperty('ticker');
  });
});
