import type { PlatformResponse } from '@/modules/crypto/types/responses/platformResponse.ts';
import type { PlatformsBalanceInsightsResponse } from '@/modules/crypto/types/responses/platformsBalanceInsightsResponse.ts';
import type { CryptoInsightsSummaryResponse } from '@/modules/crypto/types/responses/cryptoInsightsSummaryResponse.ts';
import type { CryptoChangesResponse } from '@/modules/crypto/types/responses/cryptoChangesResponse.ts';
import type { CryptoDistributionResponse } from '@/modules/crypto/types/responses/cryptoDistributionResponse.ts';
import type { PlatformDistributionResponse } from '@/modules/crypto/types/responses/platformDistributionResponse.ts';
import type { CryptoDetailsResponse } from '@/modules/crypto/types/responses/cryptoDetailsResponse.ts';
import type { PlatformDetailsResponse } from '@/modules/crypto/types/responses/platformDetailsResponse.ts';
import type { CryptoDatesBalanceResponse } from '@/modules/crypto/types/responses/cryptoDatesBalanceResponse.ts';
import type { CryptoBtcDatesBalanceResponse } from '@/modules/crypto/types/responses/cryptoBtcDatesBalanceResponse.ts';
import type { AllCryptoInsightsResponse } from '@/modules/crypto/types/responses/allCryptoInsightsResponse.ts';

export const allCryptoInsights: AllCryptoInsightsResponse = {
  balances: {
    usd: '20280',
  },
  valuation: {
    complete: false,
    unpricedCryptoCount: 1,
  },
  cryptos: [
    {
      coingeckoId: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
      quantity: '0.25',
      price: {
        usd: '62400',
        btc: '1',
      },
      balances: {
        usd: '15600',
      },
      allocationPercentage: 76.92,
      priceChange: {
        changePercentageIn24h: 2.34,
        changePercentageIn7d: 3.18,
        changePercentageIn30d: 10.42,
      },
      historicalSummary: {
        averageBuySellPrice: {
          averageBuyPrice: '58200',
          averageSellPrice: '61150',
        },
        historicalPnl: {
          realizedNet: '1850',
          realizedPct: '12.45',
          unrealizedNet: '1050',
          unrealizedPct: '7.22',
        },
      },
    },
    {
      coingeckoId: 'ethereum',
      name: 'Ethereum',
      symbol: 'ETH',
      image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
      quantity: '1.5',
      price: {
        usd: '3120',
        btc: '0.05',
      },
      balances: {
        usd: '4680',
      },
      allocationPercentage: 23.08,
      priceChange: {
        changePercentageIn24h: -1.12,
        changePercentageIn7d: -0.86,
        changePercentageIn30d: 5.73,
      },
      historicalSummary: null,
    },
    {
      coingeckoId: 'unpriced-crypto',
      name: null,
      symbol: null,
      image: null,
      quantity: '0.75',
      price: {
        usd: null,
        btc: null,
      },
      balances: {
        usd: null,
      },
      allocationPercentage: null,
      priceChange: null,
      historicalSummary: null,
      valuationStatus: 'UNAVAILABLE',
    },
  ],
};

export const cryptoDatesBalance: CryptoDatesBalanceResponse = {
  balances: [
    {
      date: '2026-11-30',
      balance: '20500.00',
    },
    {
      date: '2026-12-01',
      balance: '13200.00',
    },
    {
      date: '2026-12-02',
      balance: '26800.00',
    },
    {
      date: '2026-12-03',
      balance: '11600.00',
    },
    {
      date: '2026-12-04',
      balance: '23100.00',
    },
    {
      date: '2026-12-05',
      balance: '16400.00',
    },
    {
      date: '2026-12-06',
      balance: '18200.00',
    },
  ],
  percentageChange: -11.22,
  absoluteChange: '-2300.00',
};

export const cryptoBtcDatesBalance: CryptoBtcDatesBalanceResponse = {
  balances: [
    {
      date: '2026-11-30',
      balance: '0.2917',
    },
    {
      date: '2026-12-01',
      balance: '0.2948',
    },
    {
      date: '2026-12-02',
      balance: null,
    },
    {
      date: '2026-12-03',
      balance: '0.2962',
    },
    {
      date: '2026-12-04',
      balance: '0.2951',
    },
    {
      date: '2026-12-05',
      balance: '0.2984',
    },
    {
      date: '2026-12-06',
      balance: '0.3012',
    },
  ],
  percentageChange: 3.26,
  absoluteChange: '0.0095',
};

export const cryptoInsightsSummary: CryptoInsightsSummaryResponse = {
  balances: {
    total: {
      usd: '18200.40',
      btc: '0.2917',
    },
    liquidity: '2100.50',
  },
  change24h: {
    usd: {
      amount: '-206.50',
      percentage: -1.12,
    },
    btc: {
      amount: '0.0031',
      percentage: 1.07,
    },
  },
  topPerformers24h: {
    best: {
      id: 'dogecoin',
      name: 'Dogecoin',
      symbol: 'DOGE',
      image: 'https://assets.coingecko.com/coins/images/5/small/dogecoin.png',
      price: {
        usd: '0.1602',
      },
      change24h: {
        percentage: 4.88,
      },
    },
    worst: {
      id: 'ethereum',
      name: 'Ethereum',
      symbol: 'ETH',
      image: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
      price: {
        usd: '3120.40',
      },
      change24h: {
        percentage: -1.42,
      },
    },
  },
};

export const cryptoChanges: CryptoChangesResponse = {
  cryptos: [
    {
      coingeckoId: 'bitcoin',
      symbol: 'BTC',
      price: '46228.00',
      percentageChange: -1.76,
    },
    {
      coingeckoId: 'solana',
      symbol: 'SOL',
      price: '59.19',
      percentageChange: -1.63,
    },
    {
      coingeckoId: 'ripple',
      symbol: 'XRP',
      price: '0.776372',
      percentageChange: -2.05,
    },
    {
      coingeckoId: 'binancecoin',
      symbol: 'BNB',
      price: '449.69',
      percentageChange: -0.88,
    },
  ],
};

export const cryptoBalanceDistribution: CryptoDistributionResponse = {
  balances: {
    usd: '20000.00',
  },
  valuation: {
    complete: true,
    unpricedCryptoCount: 0,
  },
  topCryptosLimit: 10,
  cryptos: [
    {
      coingeckoId: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
      balances: {
        usd: '8000.00',
      },
      allocationPercentage: 40,
    },
    {
      coingeckoId: 'ethereum',
      name: 'Ethereum',
      symbol: 'ETH',
      image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
      balances: {
        usd: '4000.00',
      },
      allocationPercentage: 20,
    },
    {
      coingeckoId: 'solana',
      name: 'Solana',
      symbol: 'SOL',
      image: 'https://coin-images.coingecko.com/coins/images/4128/large/solana.png',
      balances: {
        usd: '2000.00',
      },
      allocationPercentage: 10,
    },
    {
      coingeckoId: 'binancecoin',
      name: 'BNB',
      symbol: 'BNB',
      image: 'https://coin-images.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
      balances: {
        usd: '1200.00',
      },
      allocationPercentage: 6,
    },
    {
      coingeckoId: 'dogecoin',
      name: 'Dogecoin',
      symbol: 'DOGE',
      image: 'https://coin-images.coingecko.com/coins/images/5/large/dogecoin.png',
      balances: {
        usd: '1000.00',
      },
      allocationPercentage: 5,
    },
    {
      coingeckoId: 'cardano',
      name: 'Cardano',
      symbol: 'ADA',
      image: 'https://coin-images.coingecko.com/coins/images/975/large/cardano.png',
      balances: {
        usd: '800.00',
      },
      allocationPercentage: 4,
    },
    {
      coingeckoId: 'ripple',
      name: 'XRP',
      symbol: 'XRP',
      image: 'https://coin-images.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
      balances: {
        usd: '600.00',
      },
      allocationPercentage: 3,
    },
    {
      coingeckoId: 'avalanche-2',
      name: 'Avalanche',
      symbol: 'AVAX',
      image: 'https://coin-images.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png',
      balances: {
        usd: '400.00',
      },
      allocationPercentage: 2,
    },
    {
      coingeckoId: 'polkadot',
      name: 'Polkadot',
      symbol: 'DOT',
      image: 'https://coin-images.coingecko.com/coins/images/12171/large/polkadot.png',
      balances: {
        usd: '300.00',
      },
      allocationPercentage: 1.5,
    },
    {
      coingeckoId: 'chainlink',
      name: 'Chainlink',
      symbol: 'LINK',
      image: 'https://coin-images.coingecko.com/coins/images/877/large/chainlink-new-logo.png',
      balances: {
        usd: '200.00',
      },
      allocationPercentage: 1,
    },
  ],
  others: {
    name: 'Others',
    balances: {
      usd: '1500.00',
    },
    allocationPercentage: 7.5,
    cryptoCount: 4,
  },
};

export const cryptoPlatformDistribution: PlatformDistributionResponse = {
  balances: {
    usd: '20000.00',
  },
  valuation: {
    complete: true,
    unpricedCryptoCount: 0,
  },
  topPlatformsLimit: 10,
  platforms: [
    {
      id: '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60',
      name: 'Binance',
      type: 'CEX',
      balances: {
        usd: '6000.00',
      },
      allocationPercentage: 30,
    },
    {
      id: '8a2c6f10-7d3e-4b91-a5c8-2f6e9d1b4a73',
      name: 'Coinbase',
      type: 'CEX',
      balances: {
        usd: '4000.00',
      },
      allocationPercentage: 20,
    },
    {
      id: '0dc03957-81f4-44fd-b089-85857a468d01',
      name: 'Kraken',
      type: 'CEX',
      balances: {
        usd: '2400.00',
      },
      allocationPercentage: 12,
    },
    {
      id: 'd5e9d911-3b85-4df8-ac97-72ae36e51878',
      name: 'OKX',
      type: 'CEX',
      balances: {
        usd: '1600.00',
      },
      allocationPercentage: 8,
    },
    {
      id: 'c5e9a2d4-1b7f-4a63-8d0c-6f3b2e9a1d85',
      name: 'Uniswap',
      type: 'DEX',
      balances: {
        usd: '1200.00',
      },
      allocationPercentage: 6,
    },
    {
      id: '1d7b3f9a-6c2e-48d5-b1a4-9e8f0c3d7a62',
      name: 'MetaMask',
      type: 'HOT_WALLET',
      balances: {
        usd: '1000.00',
      },
      allocationPercentage: 5,
    },
    {
      id: 'a4f8c2e6-9d1b-47a3-8c5f-2e6d0b9a1f74',
      name: 'Ledger',
      type: 'COLD_WALLET',
      balances: {
        usd: '800.00',
      },
      allocationPercentage: 4,
    },
    {
      id: '2b1f3a9d-5c7e-4a61-8d2f-9b6e0c3a7f51',
      name: 'Bybit',
      type: 'CEX',
      balances: {
        usd: '600.00',
      },
      allocationPercentage: 3,
    },
    {
      id: '6a4d8c2f-1e7b-4a93-b5d0-3f9c2e6a1b74',
      name: 'Bitget',
      type: 'CEX',
      balances: {
        usd: '400.00',
      },
      allocationPercentage: 2,
    },
    {
      id: '9c3e7a1b-5d2f-4b86-a0c4-8e1f6b3d7a92',
      name: 'KuCoin',
      type: 'CEX',
      balances: {
        usd: '200.00',
      },
      allocationPercentage: 1,
    },
  ],
  others: {
    name: 'Others',
    balances: {
      usd: '1800.00',
    },
    allocationPercentage: 9,
    platformCount: 4,
  },
};

export const cryptoBitcoinDetails: CryptoDetailsResponse = {
  cryptoInfo: {
    coingeckoId: 'bitcoin',
    name: 'Bitcoin',
    symbol: 'BTC',
    image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
    price: {
      usd: '20000.00',
    },
  },
  quantity: '0.5',
  balances: {
    usd: '10000.00',
  },
  topPlatformsLimit: 10,
  platforms: [
    {
      platformId: '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60',
      holdingId: '00000000-0000-4000-8000-000000000001',
      platformName: 'Binance',
      quantity: '0.1',
      balances: {
        usd: '2000.00',
      },
      allocationPercentage: 20,
    },
    {
      platformId: '8a2c6f10-7d3e-4b91-a5c8-2f6e9d1b4a73',
      holdingId: '00000000-0000-4000-8000-000000000014',
      platformName: 'Coinbase',
      quantity: '0.075',
      balances: {
        usd: '1500.00',
      },
      allocationPercentage: 15,
    },
    {
      platformId: '0dc03957-81f4-44fd-b089-85857a468d01',
      holdingId: '00000000-0000-4000-8000-000000000015',
      platformName: 'Kraken',
      quantity: '0.06',
      balances: {
        usd: '1200.00',
      },
      allocationPercentage: 12,
    },
    {
      platformId: 'd5e9d911-3b85-4df8-ac97-72ae36e51878',
      holdingId: '00000000-0000-4000-8000-000000000016',
      platformName: 'OKX',
      quantity: '0.05',
      balances: {
        usd: '1000.00',
      },
      allocationPercentage: 10,
    },
    {
      platformId: 'c5e9a2d4-1b7f-4a63-8d0c-6f3b2e9a1d85',
      holdingId: '00000000-0000-4000-8000-000000000017',
      platformName: 'Uniswap',
      quantity: '0.045',
      balances: {
        usd: '900.00',
      },
      allocationPercentage: 9,
    },
    {
      platformId: '1d7b3f9a-6c2e-48d5-b1a4-9e8f0c3d7a62',
      holdingId: '00000000-0000-4000-8000-000000000018',
      platformName: 'MetaMask',
      quantity: '0.04',
      balances: {
        usd: '800.00',
      },
      allocationPercentage: 8,
    },
    {
      platformId: 'a4f8c2e6-9d1b-47a3-8c5f-2e6d0b9a1f74',
      holdingId: '00000000-0000-4000-8000-000000000019',
      platformName: 'Ledger',
      quantity: '0.035',
      balances: {
        usd: '700.00',
      },
      allocationPercentage: 7,
    },
    {
      platformId: '2b1f3a9d-5c7e-4a61-8d2f-9b6e0c3a7f51',
      holdingId: '00000000-0000-4000-8000-000000000020',
      platformName: 'Bybit',
      quantity: '0.03',
      balances: {
        usd: '600.00',
      },
      allocationPercentage: 6,
    },
    {
      platformId: '6a4d8c2f-1e7b-4a93-b5d0-3f9c2e6a1b74',
      holdingId: '00000000-0000-4000-8000-000000000021',
      platformName: 'Bitget',
      quantity: '0.025',
      balances: {
        usd: '500.00',
      },
      allocationPercentage: 5,
    },
    {
      platformId: '9c3e7a1b-5d2f-4b86-a0c4-8e1f6b3d7a92',
      holdingId: '00000000-0000-4000-8000-000000000022',
      platformName: 'KuCoin',
      quantity: '0.015',
      balances: {
        usd: '300.00',
      },
      allocationPercentage: 3,
    },
    {
      platformId: 'dcbfe983-f222-4fd8-a1a6-836474c4e907',
      holdingId: '00000000-0000-4000-8000-000000000023',
      platformName: 'Gemini',
      quantity: '0.015',
      balances: {
        usd: '300.00',
      },
      allocationPercentage: 3,
    },
    {
      platformId: 'cb105cc3-61e9-4bf1-9c19-878a44f496e9',
      holdingId: '00000000-0000-4000-8000-000000000024',
      platformName: 'Crypto.com',
      quantity: '0.01',
      balances: {
        usd: '200.00',
      },
      allocationPercentage: 2,
    },
  ],
  others: {
    name: 'Others',
    quantity: '0.025',
    balances: {
      usd: '500.00',
    },
    allocationPercentage: 5,
    platformCount: 2,
  },
};

export const cryptoEthereumDetails: CryptoDetailsResponse = {
  cryptoInfo: {
    coingeckoId: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
    price: {
      usd: '3500.00',
    },
  },
  quantity: '2.5',
  balances: {
    usd: '8750.00',
  },
  topPlatformsLimit: 10,
  platforms: [
    {
      platformId: '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60',
      holdingId: '00000000-0000-4000-8000-000000000002',
      platformName: 'Binance',
      quantity: '1.75',
      balances: {
        usd: '6125.00',
      },
      allocationPercentage: 70,
    },
    {
      platformId: '8a2c6f10-7d3e-4b91-a5c8-2f6e9d1b4a73',
      holdingId: '00000000-0000-4000-8000-000000000025',
      platformName: 'Coinbase',
      quantity: '0.75',
      balances: {
        usd: '2625.00',
      },
      allocationPercentage: 30,
    },
  ],
  others: null,
};

export const cryptoUnpricedDetails: CryptoDetailsResponse = {
  cryptoInfo: {
    coingeckoId: 'unpriced-crypto',
    name: null,
    symbol: null,
    image: null,
    price: {
      usd: null,
    },
    valuationStatus: 'UNAVAILABLE',
  },
  quantity: '0.5',
  balances: {
    usd: null,
  },
  valuation: {
    complete: false,
    unpricedCryptoCount: 1,
  },
  topPlatformsLimit: 10,
  platforms: [
    {
      platformId: 'dcbfe983-f222-4fd8-a1a6-836474c4e907',
      holdingId: '00000000-0000-4000-8000-000000000026',
      platformName: 'Unpriced Wallet',
      quantity: '0.5',
      balances: {
        usd: null,
      },
      allocationPercentage: null,
    },
  ],
  others: null,
};

export const cryptoPlatformDetails: PlatformDetailsResponse = {
  platformInfo: {
    id: '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60',
    name: 'Binance',
    type: 'CEX',
  },
  balances: {
    usd: '47676.40',
    btc: '0.7640',
  },
  topCryptosLimit: 10,
  cryptos: [
    {
      holdingId: '00000000-0000-4000-8000-000000000001',
      coingeckoId: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
      quantity: '0.2917',
      balances: {
        usd: '18202.40',
      },
      allocationPercentage: 38.18,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000002',
      coingeckoId: 'ethereum',
      name: 'Ethereum',
      symbol: 'ETH',
      image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
      quantity: '4.12',
      balances: {
        usd: '11731.00',
      },
      allocationPercentage: 24.6,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000003',
      coingeckoId: 'solana',
      name: 'Solana',
      symbol: 'SOL',
      image: 'https://coin-images.coingecko.com/coins/images/4128/large/solana.png',
      quantity: '35.8',
      balances: {
        usd: '6726.00',
      },
      allocationPercentage: 14.11,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000004',
      coingeckoId: 'binancecoin',
      name: 'BNB',
      symbol: 'BNB',
      image: 'https://coin-images.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
      quantity: '12.4',
      balances: {
        usd: '4912.00',
      },
      allocationPercentage: 10.3,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000005',
      coingeckoId: 'dogecoin',
      name: 'Dogecoin',
      symbol: 'DOGE',
      image: 'https://coin-images.coingecko.com/coins/images/5/large/dogecoin.png',
      quantity: '8400',
      balances: {
        usd: '3768.00',
      },
      allocationPercentage: 7.9,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000006',
      coingeckoId: 'avalanche-2',
      name: 'Avalanche',
      symbol: 'AVAX',
      image: null,
      quantity: '12',
      balances: {
        usd: '600.00',
      },
      allocationPercentage: 1.26,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000007',
      coingeckoId: 'ripple',
      name: 'XRP',
      symbol: 'XRP',
      image: null,
      quantity: '250',
      balances: {
        usd: '500.00',
      },
      allocationPercentage: 1.05,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000008',
      coingeckoId: 'cardano',
      name: 'Cardano',
      symbol: 'ADA',
      image: null,
      quantity: '500',
      balances: {
        usd: '400.00',
      },
      allocationPercentage: 0.84,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000009',
      coingeckoId: 'polkadot',
      name: 'Polkadot',
      symbol: 'DOT',
      image: null,
      quantity: '30',
      balances: {
        usd: '300.00',
      },
      allocationPercentage: 0.63,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000010',
      coingeckoId: 'chainlink',
      name: 'Chainlink',
      symbol: 'LINK',
      image: null,
      quantity: '20',
      balances: {
        usd: '200.00',
      },
      allocationPercentage: 0.42,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000011',
      coingeckoId: 'litecoin',
      name: 'Litecoin',
      symbol: 'LTC',
      image: null,
      quantity: '2',
      balances: {
        usd: '200.00',
      },
      allocationPercentage: 0.42,
    },
    {
      holdingId: '00000000-0000-4000-8000-000000000012',
      coingeckoId: 'stellar',
      name: 'Stellar',
      symbol: 'XLM',
      image: null,
      quantity: '100',
      balances: {
        usd: '137.00',
      },
      allocationPercentage: 0.29,
    },
  ],
  others: {
    name: 'Others',
    balances: {
      usd: '337.00',
    },
    allocationPercentage: 0.71,
    cryptoCount: 2,
  },
};

export const cryptoPlatformDetailsUnpriced: PlatformDetailsResponse = {
  platformInfo: {
    id: '8a2c6f10-7d3e-4b91-a5c8-2f6e9d1b4a73',
    name: 'Coinbase',
    type: 'CEX',
  },
  balances: {
    usd: null,
  },
  valuation: {
    complete: false,
    unpricedCryptoCount: 1,
  },
  topCryptosLimit: 10,
  cryptos: [
    {
      holdingId: '00000000-0000-4000-8000-000000000013',
      coingeckoId: 'unpriced-crypto',
      name: null,
      symbol: null,
      image: null,
      quantity: '1.25',
      balances: {
        usd: null,
      },
      allocationPercentage: null,
      valuationStatus: 'UNAVAILABLE',
    },
  ],
  others: null,
};

export const cryptoPlatforms: PlatformResponse[] = [
  {
    id: '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60',
    name: 'Binance',
    type: 'CEX',
    canEdit: false,
    canDelete: false,
  },
  {
    id: '8a2c6f10-7d3e-4b91-a5c8-2f6e9d1b4a73',
    name: 'Coinbase',
    type: 'CEX',
    canEdit: false,
    canDelete: false,
  },
  {
    id: 'c5e9a2d4-1b7f-4a63-8d0c-6f3b2e9a1d85',
    name: 'Uniswap',
    type: 'DEX',
    canEdit: false,
    canDelete: false,
  },
  {
    id: '1d7b3f9a-6c2e-48d5-b1a4-9e8f0c3d7a62',
    name: 'MetaMask',
    type: 'HOT_WALLET',
    canEdit: false,
    canDelete: false,
  },
  {
    id: 'a4f8c2e6-9d1b-47a3-8c5f-2e6d0b9a1f74',
    name: 'Ledger',
    type: 'COLD_WALLET',
    canEdit: false,
    canDelete: false,
  },
  {
    id: '0dc03957-81f4-44fd-b089-85857a468d01',
    name: 'Kraken',
    type: 'CEX',
    canEdit: false,
    canDelete: false,
  },
  {
    id: 'd5e9d911-3b85-4df8-ac97-72ae36e51878',
    name: 'OKX',
    type: 'CEX',
    canEdit: false,
    canDelete: false,
  },
  {
    id: 'e8f4a1c6-2d7b-4a90-b3e5-6c1f8d2a7b49',
    name: 'Empty Wallet',
    type: 'HOT_WALLET',
    canEdit: true,
    canDelete: true,
  },
];

export const cryptoPlatformBalanceInsights: PlatformsBalanceInsightsResponse = {
  platforms: [
    {
      id: '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60',
      name: 'Binance',
      type: 'CEX',
      balances: {
        usd: '40000.00',
      },
      allocationPercentage: 40,
    },
    {
      id: '8a2c6f10-7d3e-4b91-a5c8-2f6e9d1b4a73',
      name: 'Coinbase',
      type: 'CEX',
      balances: {
        usd: '25000.00',
      },
      allocationPercentage: 25,
    },
    {
      id: '0dc03957-81f4-44fd-b089-85857a468d01',
      name: 'Kraken',
      type: 'CEX',
      balances: {
        usd: '15000.00',
      },
      allocationPercentage: 15,
    },
    {
      id: 'd5e9d911-3b85-4df8-ac97-72ae36e51878',
      name: 'OKX',
      type: 'CEX',
      balances: {
        usd: '10000.00',
      },
      allocationPercentage: 10,
    },
    {
      id: 'c5e9a2d4-1b7f-4a63-8d0c-6f3b2e9a1d85',
      name: 'Uniswap',
      type: 'DEX',
      balances: {
        usd: '5000.00',
      },
      allocationPercentage: 5,
    },
    {
      id: '1d7b3f9a-6c2e-48d5-b1a4-9e8f0c3d7a62',
      name: 'MetaMask',
      type: 'HOT_WALLET',
      balances: {
        usd: '4000.00',
      },
      allocationPercentage: 4,
    },
    {
      id: 'a4f8c2e6-9d1b-47a3-8c5f-2e6d0b9a1f74',
      name: 'Ledger',
      type: 'COLD_WALLET',
      balances: {
        usd: '1000.00',
      },
      allocationPercentage: 1,
    },
    {
      id: 'e8f4a1c6-2d7b-4a90-b3e5-6c1f8d2a7b49',
      name: 'Empty Wallet',
      type: 'HOT_WALLET',
      balances: {
        usd: '0.00',
      },
      allocationPercentage: 0,
    },
  ],
};

export interface MockCryptoHolding {
  name: string;
  ticker: string;
  coingeckoId?: string;
  quantity: number;
  percentage: number;
  usdBalance: number;
  color: string;
}

export const mockCryptoHoldings: MockCryptoHolding[] = [
  {
    name: 'Bitcoin',
    ticker: 'BTC',
    coingeckoId: 'bitcoin',
    quantity: 0.2917,
    percentage: 38.2,
    usdBalance: 18_202.4,
    color: '#f59e0b',
  },
  {
    name: 'Ethereum',
    ticker: 'ETH',
    coingeckoId: 'ethereum',
    quantity: 4.12,
    percentage: 24.6,
    usdBalance: 11_731.0,
    color: '#60a5fa',
  },
  {
    name: 'Solana',
    ticker: 'SOL',
    coingeckoId: 'solana',
    quantity: 35.8,
    percentage: 14.1,
    usdBalance: 6_726.0,
    color: '#a78bfa',
  },
  {
    name: 'BNB',
    ticker: 'BNB',
    coingeckoId: 'binancecoin',
    quantity: 12.4,
    percentage: 10.3,
    usdBalance: 4_912.0,
    color: '#fbbf24',
  },
  {
    name: 'Dogecoin',
    ticker: 'DOGE',
    coingeckoId: 'dogecoin',
    quantity: 8_400,
    percentage: 7.9,
    usdBalance: 3_768.0,
    color: '#34d399',
  },
  {
    name: 'Others',
    ticker: '',
    quantity: 0,
    percentage: 4.9,
    usdBalance: 2_337.0,
    color: '#6b7280',
  },
];
