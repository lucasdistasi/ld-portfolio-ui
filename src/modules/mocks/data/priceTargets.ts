import type { CryptoPriceTargetResponse } from '@/modules/crypto/types/responses/cryptoPriceTargetResponse.ts';

export const cryptoPriceTargets: CryptoPriceTargetResponse[] = [
  {
    id: '00000000-0000-4000-8000-000000000201',
    crypto: {
      coinGeckoId: 'bitcoin',
      coinMarketCapId: 1,
      name: 'Bitcoin',
      symbol: 'BTC',
      image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
      price: {
        usd: '46821',
        btc: '0.99822151',
      },
    },
    targetPrice: {
      usd: '100000',
    },
    changeToTarget: {
      usd: '53179',
      percentage: 113.58,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000202',
    crypto: {
      coinGeckoId: 'bitcoin',
      coinMarketCapId: 1,
      name: 'Bitcoin',
      symbol: 'BTC',
      image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
      price: {
        usd: '46821',
        btc: '0.99822151',
      },
    },
    targetPrice: {
      usd: '105000',
    },
    changeToTarget: {
      usd: '58179',
      percentage: 124.26,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000203',
    crypto: {
      coinGeckoId: 'bitcoin',
      coinMarketCapId: 1,
      name: 'Bitcoin',
      symbol: 'BTC',
      image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
      price: {
        usd: '46821',
        btc: '0.99822151',
      },
    },
    targetPrice: {
      usd: '115000',
    },
    changeToTarget: {
      usd: '68179',
      percentage: 145.62,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000204',
    crypto: {
      coinGeckoId: 'cardano',
      coinMarketCapId: 2010,
      name: 'Cardano',
      symbol: 'ADA',
      image: 'https://coin-images.coingecko.com/coins/images/975/large/cardano.png',
      price: {
        usd: '0.126274',
        btc: '0.00000269',
      },
    },
    targetPrice: {
      usd: '0.95',
    },
    changeToTarget: {
      usd: '0.823726',
      percentage: 652.33,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000205',
    crypto: {
      coinGeckoId: 'dogecoin',
      coinMarketCapId: 74,
      name: 'Dogecoin',
      symbol: 'DOGE',
      image: 'https://coin-images.coingecko.com/coins/images/5/large/dogecoin.png',
      price: {
        usd: '0.04896173',
        btc: '0.00000104',
      },
    },
    targetPrice: {
      usd: '0.25',
    },
    changeToTarget: {
      usd: '0.20103827',
      percentage: 410.6,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000206',
    crypto: {
      coinGeckoId: 'ethereum',
      coinMarketCapId: 1027,
      name: 'Ethereum',
      symbol: 'ETH',
      image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
      price: {
        usd: '1512.16',
        btc: '0.03224076',
      },
    },
    targetPrice: {
      usd: '1000',
    },
    changeToTarget: {
      usd: '-512.16',
      percentage: -33.87,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000209',
    crypto: {
      coinGeckoId: 'ethereum',
      coinMarketCapId: 1027,
      name: 'Ethereum',
      symbol: 'ETH',
      image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
      price: {
        usd: '1512.16',
        btc: '0.03224076',
      },
    },
    targetPrice: {
      usd: '3000',
    },
    changeToTarget: {
      usd: '1487.84',
      percentage: 98.39,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000207',
    crypto: {
      coinGeckoId: 'ripple',
      coinMarketCapId: 52,
      name: 'XRP',
      symbol: 'XRP',
      image: 'https://coin-images.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
      price: {
        usd: '0.766863',
        btc: '0.00001635',
      },
    },
    targetPrice: {
      usd: '2.00',
    },
    changeToTarget: {
      usd: '1.233137',
      percentage: 160.8,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000208',
    crypto: {
      coinGeckoId: 'solana',
      coinMarketCapId: 5426,
      name: 'Solana',
      symbol: 'SOL',
      image: 'https://coin-images.coingecko.com/coins/images/4128/large/solana.png',
      price: {
        usd: '58.98',
        btc: '0.0012575',
      },
    },
    targetPrice: {
      usd: '50',
    },
    changeToTarget: {
      usd: '-8.98',
      percentage: -15.23,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000210',
    crypto: {
      coinGeckoId: 'solana',
      coinMarketCapId: 5426,
      name: 'Solana',
      symbol: 'SOL',
      image: 'https://coin-images.coingecko.com/coins/images/4128/large/solana.png',
      price: {
        usd: '58.98',
        btc: '0.0012575',
      },
    },
    targetPrice: {
      usd: '200',
    },
    changeToTarget: {
      usd: '141.02',
      percentage: 239.1,
    },
  },
];
