import { beforeEach, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { env } from '@/shared/config/env';
import { server } from '@/test/server';
import { getCryptoDetails } from '@/modules/crypto/api/getCryptoDetails';
import { getCryptoChanges } from '@/modules/crypto/api/getCryptoChanges';
import { getCryptoDatesBalance } from '@/modules/crypto/api/getCryptoDatesBalance';
import { getPlatformDetails } from '@/modules/crypto/api/getPlatformDetails';
import { getCryptoDistribution } from '@/modules/crypto/api/getCryptoDistribution';
import { getCryptoInsightsSummary } from '@/modules/crypto/api/getCryptoInsightsSummary';
import { getPlatformDistribution } from '@/modules/crypto/api/getPlatformDistribution';
import { getPlatformsBalanceInsights } from '@/modules/crypto/api/getPlatformsBalanceInsights';
import { getPlatforms } from '@/modules/crypto/api/getPlatforms';
import { getCryptoCatalog } from '@/modules/crypto/api/getCryptoCatalog';
import { postPlatform } from '@/modules/crypto/api/postPlatform';
import type { PlatformRequest } from '@/modules/crypto/types/requests/platformRequest';
import { cryptoHandlers } from './crypto';
import {
  cryptoChanges,
  cryptoDatesBalance,
  cryptoPlatformDetails,
  cryptoPlatformDetailsUnpriced,
} from '../data/crypto';
import { DATE_RANGE } from '@/shared/types/date-range';

const CRYPTO_DATES_BALANCE_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/dates-balances`;

describe('crypto mock handlers', () => {
  beforeEach(() => {
    server.use(...cryptoHandlers);
  });

  it('returns BTC metrics and best/worst performers in the insights summary mock', async () => {
    const response = await getCryptoInsightsSummary();

    expect(response.balances.total.btc).toBe('0.2917');
    expect(response.change24h.btc).toEqual({ amount: '0.0031', percentage: 1.07 });
    expect(response.topPerformers24h.best?.name).toBe('Dogecoin');
    expect(response.topPerformers24h.worst?.name).toBe('Ethereum');
  });

  it('serves historical crypto balances from its MSW fixture', async () => {
    const response = await getCryptoDatesBalance(DATE_RANGE.ONE_WEEK);

    expect(response).toEqual(cryptoDatesBalance);
  });

  it('serves crypto price changes from its MSW fixture', async () => {
    const response = await getCryptoChanges();

    expect(response).toEqual(cryptoChanges);
  });

  it('filters the mock crypto catalog by source platform and includes the crypto identifiers', async () => {
    const response = await getCryptoCatalog({ platformId: cryptoPlatformDetails.platformInfo.id });

    expect(response.cryptos.map(({ coinGeckoId }) => coinGeckoId)).toEqual(
      expect.arrayContaining(['bitcoin', 'ethereum', 'solana', 'binancecoin', 'dogecoin']),
    );
    expect(response.cryptos.some(({ coinGeckoId }) => coinGeckoId === 'tether')).toBe(false);
    const bitcoin = response.cryptos.find(({ coinGeckoId }) => coinGeckoId === 'bitcoin');
    expect(bitcoin).toMatchObject({
      coinGeckoId: 'bitcoin',
      coinMarketCapId: 1,
      name: 'Bitcoin',
      ticker: 'BTC',
    });
    expect(bitcoin?.image).toBe('https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400');
  });

  it('forwards the selected historical balance date range', async () => {
    let requestedDateRange: string | null = null;
    server.use(
      http.get(CRYPTO_DATES_BALANCE_URL, ({ request }) => {
        requestedDateRange = new URL(request.url).searchParams.get('dateRange');
        return HttpResponse.json(cryptoDatesBalance);
      }),
    );

    const response = await getCryptoDatesBalance(DATE_RANGE.ONE_MONTH);

    expect(requestedDateRange).toBe(DATE_RANGE.ONE_MONTH);
    expect(response).toEqual(cryptoDatesBalance);
  });

  it('returns top crypto distribution data with an Others aggregate', async () => {
    const response = await getCryptoDistribution();

    expect(response.topCryptosLimit).toBe(10);
    expect(response.cryptos).toHaveLength(10);
    expect(response.cryptos[0]).toMatchObject({
      coingeckoId: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      balances: {
        usd: '8000.00',
      },
      allocationPercentage: 40,
    });
    expect(response.others).toEqual({
      name: 'Others',
      balances: {
        usd: '1500.00',
      },
      allocationPercentage: 7.5,
      cryptoCount: 4,
    });
  });

  it('returns complete crypto detail data using the CoinGecko ID path parameter', async () => {
    const response = await getCryptoDetails('bitcoin');

    expect(response.cryptoInfo).toMatchObject({
      coingeckoId: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      price: {
        usd: '20000.00',
      },
    });
    expect(response.platforms).toHaveLength(12);
    expect(response.others).toMatchObject({
      name: 'Others',
      quantity: '0.025',
      balances: {
        usd: '500.00',
      },
      allocationPercentage: 5,
      platformCount: 2,
    });
  });

  it('returns crypto detail data with a null Others aggregate when none exists', async () => {
    const response = await getCryptoDetails('ethereum');

    expect(response.cryptoInfo.coingeckoId).toBe('ethereum');
    expect(response.platforms).toHaveLength(2);
    expect(response.others).toBeNull();
  });

  it('returns complete platform details using the platform UUID path parameter', async () => {
    const response = await getPlatformDetails(cryptoPlatformDetails.platformInfo.id);

    expect(response.platformInfo).toEqual(cryptoPlatformDetails.platformInfo);
    expect(response.balances).toEqual(cryptoPlatformDetails.balances);
    expect(response.topCryptosLimit).toBe(10);
    expect(response.cryptos).toHaveLength(12);
    expect(response.cryptos[0]).toMatchObject({
      holdingId: cryptoPlatformDetails.cryptos[0].holdingId,
      coingeckoId: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      quantity: '0.2917',
      balances: {
        usd: '18202.40',
      },
      allocationPercentage: 38.18,
    });
    expect(response.others).toEqual({
      name: 'Others',
      balances: {
        usd: '337.00',
      },
      allocationPercentage: 0.71,
      cryptoCount: 2,
    });
  });

  it('returns platform details with nullable valuation fields and others null', async () => {
    const response = await getPlatformDetails(cryptoPlatformDetailsUnpriced.platformInfo.id);

    expect(response.balances.usd).toBeNull();
    expect(response.valuation).toEqual({ complete: false, unpricedCryptoCount: 1 });
    expect(response.cryptos[0]).toMatchObject({
      name: null,
      symbol: null,
      image: null,
      balances: {
        usd: null,
      },
      allocationPercentage: null,
      valuationStatus: 'UNAVAILABLE',
    });
    expect(response.others).toBeNull();
  });

  it('returns top platform distribution data with an Others aggregate', async () => {
    const response = await getPlatformDistribution();

    expect(response.topPlatformsLimit).toBe(10);
    expect(response.platforms).toHaveLength(10);
    expect(response.platforms[0]).toMatchObject({
      name: 'Binance',
      type: 'CEX',
      balances: {
        usd: '6000.00',
      },
      allocationPercentage: 30,
    });
    expect(response.others).toEqual({
      name: 'Others',
      balances: {
        usd: '1800.00',
      },
      allocationPercentage: 9,
      platformCount: 4,
    });
  });

  it('returns illustrative platform balance insights in balance order', async () => {
    const response = await getPlatformsBalanceInsights();

    expect(response.platforms.map(({ name }) => name)).toEqual([
      'Binance',
      'Coinbase',
      'Kraken',
      'OKX',
      'Uniswap',
      'MetaMask',
      'Ledger',
      'Empty Wallet',
    ]);
    expect(response.platforms[0]).toMatchObject({
      balances: {
        usd: '40000.00',
      },
      allocationPercentage: 40,
    });
    expect(response.platforms.reduce((total, { allocationPercentage }) => total + (allocationPercentage ?? 0), 0)).toBe(
      100,
    );
  });

  it('returns a created platform without persisting it in the mock list', async () => {
    const originalPlatforms = await getPlatforms();
    const createdPlatform = await postPlatform({ name: '  Kraken   Pro ', type: 'HOT_WALLET' });

    expect(typeof createdPlatform.id).toBe('string');
    expect(createdPlatform.name).toBe('KRAKEN PRO');
    expect(createdPlatform.type).toBe('HOT_WALLET');
    expect(await getPlatforms()).toEqual(originalPlatforms);
  });

  it('returns the service validation problem for an invalid platform name', async () => {
    await expect(postPlatform({ name: 'Coinbase!', type: 'CEX' })).rejects.toMatchObject({
      name: 'ApiError',
      problem: {
        title: 'Bad Request',
        status: 400,
        detail: 'Validation failed for request body',
        errors: ['Platform name contains invalid characters'],
      },
    });
  });

  it('rejects duplicate names from the static mock list', async () => {
    await expect(postPlatform({ name: 'binance', type: 'CEX' })).rejects.toMatchObject({
      name: 'ApiError',
      problem: {
        title: 'Conflict',
        status: 409,
        detail: "Platform with name 'BINANCE' already exists",
        errors: ["Platform with name 'BINANCE' already exists"],
      },
    });
  });

  it('rejects a platform type that is not part of the backend enum', async () => {
    const invalidRequest = { name: 'Kraken', type: 'HOT WALLET' } as unknown as PlatformRequest;

    await expect(postPlatform(invalidRequest)).rejects.toMatchObject({
      name: 'ApiError',
      problem: {
        title: 'Bad Request',
        status: 400,
        detail: "Value 'HOT WALLET' is not valid for field 'type'. Allowed values: HOT_WALLET, COLD_WALLET, CEX, DEX",
      },
    });
  });
});
