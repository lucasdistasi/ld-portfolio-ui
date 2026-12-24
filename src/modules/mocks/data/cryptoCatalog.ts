import type { CryptoCatalogCryptoResponse } from '@/modules/crypto/types/responses/cryptoCatalogResponse.ts';

export const cryptoCatalog: CryptoCatalogCryptoResponse[] = [
  {
    coinGeckoId: 'bitcoin',
    coinMarketCapId: 1,
    name: 'Bitcoin',
    ticker: 'BTC',
    image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
  },
  {
    coinGeckoId: 'ethereum',
    coinMarketCapId: 1027,
    name: 'Ethereum',
    ticker: 'ETH',
    image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
  },
  {
    coinGeckoId: 'solana',
    coinMarketCapId: 5426,
    name: 'Solana',
    ticker: 'SOL',
    image: 'https://coin-images.coingecko.com/coins/images/4128/large/solana.png',
  },
  {
    coinGeckoId: 'binancecoin',
    coinMarketCapId: 1839,
    name: 'BNB',
    ticker: 'BNB',
    image: null,
  },
  {
    coinGeckoId: 'cardano',
    coinMarketCapId: 2010,
    name: 'Cardano',
    ticker: 'ADA',
    image: 'https://coin-images.coingecko.com/coins/images/975/large/cardano.png',
  },
  {
    coinGeckoId: 'dogecoin',
    coinMarketCapId: 74,
    name: 'Dogecoin',
    ticker: 'DOGE',
    image: 'https://coin-images.coingecko.com/coins/images/5/large/dogecoin.png',
  },
  {
    coinGeckoId: 'ripple',
    coinMarketCapId: 52,
    name: 'XRP',
    ticker: 'XRP',
    image: 'https://coin-images.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
  },
  {
    coinGeckoId: 'tether',
    coinMarketCapId: 825,
    name: 'Tether',
    ticker: 'USDT',
    image: 'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661',
  },
  {
    coinGeckoId: 'usd-coin',
    coinMarketCapId: 3408,
    name: 'USD Coin',
    ticker: 'USDC',
    image: 'https://coin-images.coingecko.com/coins/images/6319/large/USDC.png?1769615602',
  },
];
