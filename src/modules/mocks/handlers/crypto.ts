import { http, HttpResponse } from 'msw/http';
import { env } from '@/shared/config/env.ts';
import type { PlatformType } from '@/modules/crypto/types/requests/platformRequest.ts';
import {
  cryptoBalanceDistribution,
  cryptoAssetAllocation,
  cryptoChanges,
  cryptoBitcoinDetails,
  cryptoEthereumDetails,
  cryptoPlatformDetails,
  cryptoPlatformDetailsUnpriced,
  cryptoInsightsSummary,
  cryptoPlatformBalanceInsights,
  cryptoPlatformDistribution,
  cryptoPlatforms,
  cryptoUnpricedDetails,
  cryptoDatesBalance,
  cryptoBtcDatesBalance,
  allCryptoInsights,
} from '../data/crypto.ts';
import { cryptoGoals } from '../data/goals.ts';
import { cryptoPriceTargets } from '../data/priceTargets.ts';
import { cryptoCatalog } from '../data/cryptoCatalog.ts';

const api = env.api.cryptoBalanceTrackerApiBaseUrl;
const allowedPlatformTypes: PlatformType[] = ['HOT_WALLET', 'COLD_WALLET', 'CEX', 'DEX'];
const platformNamePattern = /^[A-Za-z0-9 ]+$/;

function problemResponse(status: number, title: string, detail: string, errors: string[]) {
  return HttpResponse.json(
    {
      type: 'about:blank',
      title,
      status,
      detail,
      errors,
    },
    {
      status,
      headers: { 'Content-Type': 'application/problem+json' },
    },
  );
}

function badRequest(detail: string, errors = [detail]) {
  return problemResponse(400, 'Bad Request', detail, errors);
}

export const cryptoHandlers = [
  http.get(`${api}/v1/cryptos/catalog`, ({ request }) => {
    const url = new URL(request.url);
    const stablecoinsOnly = url.searchParams.get('stablecoinsOnly') === 'true';
    const platformId = url.searchParams.get('platformId');

    if (stablecoinsOnly) {
      const stablecoinIds = new Set(['tether', 'usd-coin']);
      return HttpResponse.json({
        cryptos: cryptoCatalog.filter(({ coinGeckoId }) => stablecoinIds.has(coinGeckoId)),
      });
    }

    if (platformId) {
      const platformDetails = [cryptoPlatformDetails, cryptoPlatformDetailsUnpriced].find(
        ({ platformInfo }) => platformInfo.id === platformId,
      );
      const platformCryptoIds = new Set(platformDetails?.cryptos.map(({ coingeckoId }) => coingeckoId) ?? []);

      return HttpResponse.json({
        cryptos: cryptoCatalog.filter(({ coinGeckoId }) => platformCryptoIds.has(coinGeckoId)),
      });
    }

    return HttpResponse.json({
      cryptos: cryptoCatalog,
    });
  }),
  http.get(`${api}/v1/goals`, ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 0);
    const size = Number(url.searchParams.get('size') ?? 10);
    const start = page * size;
    const content = cryptoGoals.slice(start, start + size);
    const totalPages = Math.ceil(cryptoGoals.length / size);

    return HttpResponse.json({
      page,
      totalPages,
      totalElements: cryptoGoals.length,
      currentPageSize: content.length,
      hasNextPage: page + 1 < totalPages,
      hasPreviousPage: page > 0,
      content,
    });
  }),
  http.get(`${api}/v1/price-targets`, ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 0);
    const size = Number(url.searchParams.get('size') ?? 10);
    const start = page * size;
    const content = cryptoPriceTargets.slice(start, start + size);
    const totalPages = Math.ceil(cryptoPriceTargets.length / size);

    return HttpResponse.json({
      page,
      totalPages,
      totalElements: cryptoPriceTargets.length,
      currentPageSize: content.length,
      hasNextPage: page + 1 < totalPages,
      hasPreviousPage: page > 0,
      content,
    });
  }),
  http.get(`${api}/v1/insights/cryptos`, () => HttpResponse.json(allCryptoInsights)),
  http.get(`${api}/v1/insights`, () => HttpResponse.json(cryptoInsightsSummary)),
  http.get(`${api}/v1/insights/dates-balances`, () => HttpResponse.json(cryptoDatesBalance)),
  http.get(`${api}/v1/insights/btc-dates-balances`, () => HttpResponse.json(cryptoBtcDatesBalance)),
  http.get(`${api}/v1/insights/cryptos/balances`, () => HttpResponse.json(cryptoBalanceDistribution)),
  http.get(`${api}/v1/insights/assets/allocation`, () => HttpResponse.json(cryptoAssetAllocation)),
  http.get(`${api}/v1/cryptos/change`, () => HttpResponse.json(cryptoChanges)),
  http.get(`${api}/v1/insights/cryptos/:coingeckoCryptoId`, ({ params }) => {
    const detailsById = {
      bitcoin: cryptoBitcoinDetails,
      ethereum: cryptoEthereumDetails,
      'unpriced-crypto': cryptoUnpricedDetails,
    };
    const details = detailsById[params.coingeckoCryptoId as keyof typeof detailsById];

    return details
      ? HttpResponse.json(details)
      : problemResponse(404, 'Not Found', 'Crypto not found', ['Crypto not found']);
  }),
  http.get(`${api}/v1/insights/platforms`, () => HttpResponse.json(cryptoPlatformBalanceInsights)),
  http.get(`${api}/v1/insights/platforms/balances`, () => HttpResponse.json(cryptoPlatformDistribution)),
  http.get(`${api}/v1/insights/platforms/:platformId`, ({ params }) => {
    const detailsById = {
      [cryptoPlatformDetails.platformInfo.id]: cryptoPlatformDetails,
      [cryptoPlatformDetailsUnpriced.platformInfo.id]: cryptoPlatformDetailsUnpriced,
    };
    const details = detailsById[params.platformId as keyof typeof detailsById];

    return details
      ? HttpResponse.json(details)
      : problemResponse(404, 'Not Found', 'Platform not found', ['Platform not found']);
  }),
  http.get(`${api}/v1/platforms`, () => HttpResponse.json(cryptoPlatforms)),
  http.get(`${api}/v1/cryptos/transaction-holdings`, ({ request }) => {
    const platformId = new URL(request.url).searchParams.get('platformId');
    const platform = cryptoPlatforms.find(({ id }) => id === platformId);

    if (!platform || platform.type !== 'CEX') {
      return problemResponse(404, 'Not Found', 'CEX platform not found', ['CEX platform not found']);
    }

    return HttpResponse.json({
      sellableHoldings: [
        {
          coinGeckoId: 'bitcoin',
          coinMarketCapId: 1,
          name: 'Bitcoin',
          ticker: 'BTC',
          image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
          holding: 0.5,
        },
        {
          coinGeckoId: 'ethereum',
          coinMarketCapId: 1027,
          name: 'Ethereum',
          ticker: 'ETH',
          image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
          holding: 1.25,
        },
      ],
      stablecoinHoldings: [
        {
          coinGeckoId: 'tether',
          coinMarketCapId: 825,
          name: 'Tether',
          ticker: 'USDT',
          image: 'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661',
          holding: 100,
        },
        {
          coinGeckoId: 'usd-coin',
          coinMarketCapId: 3408,
          name: 'USD Coin',
          ticker: 'USDC',
          image: 'https://coin-images.coingecko.com/coins/images/6319/large/USDC.png?1769615602',
          holding: 50,
        },
      ],
    });
  }),
  http.post(`${api}/v1/platforms`, async ({ request }) => {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return badRequest('Malformed JSON syntax');
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return badRequest('JSON structure does not match expected type');
    }

    const requestBody = body as Record<string, unknown>;
    const type = requestBody.type;
    if (!Object.hasOwn(requestBody, 'type') || type == null) {
      return badRequest('JSON structure does not match expected type');
    }

    if (typeof type !== 'string' || !allowedPlatformTypes.includes(type as PlatformType)) {
      const invalidTypeValue = typeof type === 'string' ? type : (JSON.stringify(type) ?? 'unknown');
      const message = `Value '${invalidTypeValue}' is not valid for field 'type'. Allowed values: ${allowedPlatformTypes.join(', ')}`;
      return badRequest(message);
    }

    const requestName = requestBody.name;
    const name = typeof requestName === 'string' ? requestName.trim().replace(/ +/g, ' ') : requestName;
    if (name == null) {
      return badRequest('Validation failed for request body', ['Platform name cannot be null or blank']);
    }

    if (typeof name !== 'string') {
      return badRequest('JSON structure does not match expected type');
    }

    const nameErrors: string[] = [];

    if (name.length === 0) {
      nameErrors.push('Platform name cannot be null or blank');
    }

    if (name.length < 1 || name.length > 64) {
      nameErrors.push('Platform name must be between 1 and 64 characters');
    }

    if (!platformNamePattern.test(name)) {
      nameErrors.push('Platform name contains invalid characters');
    }

    if (nameErrors.length > 0) {
      return badRequest('Validation failed for request body', nameErrors.sort());
    }

    const normalizedName = name;
    const existingPlatform = cryptoPlatforms.find(
      (platform) => platform.name.toUpperCase() === normalizedName.toUpperCase(),
    );

    if (existingPlatform) {
      const message = `Platform with name '${existingPlatform.name.toUpperCase()}' already exists`;
      return problemResponse(409, 'Conflict', message, [message]);
    }

    const createdPlatform = {
      id: crypto.randomUUID(),
      name: normalizedName.toUpperCase(),
      type,
      canEdit: true,
      canDelete: true,
    };

    return HttpResponse.json(createdPlatform, { status: 201 });
  }),
];
