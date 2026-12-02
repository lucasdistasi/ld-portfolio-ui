import type { CryptoOption, FeeAssetOption, StablecoinOption } from './addTransactionDialog.types';

export const EXCHANGE_OPTIONS = [
  'Binance',
  'Coinbase',
  'Kraken',
  'OKX',
  'Bybit',
  'KuCoin',
  'Gate.io',
  'Bitfinex',
] as const;

export const STABLECOIN_OPTIONS: readonly StablecoinOption[] = [
  {
    value: 'usdt',
    symbol: 'USDT',
    label: 'USDT — Tether',
    coingeckoId: 'tether',
    coinmarketcapId: '825',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661',
  },
  {
    value: 'usdc',
    symbol: 'USDC',
    label: 'USDC — USD Coin',
    coingeckoId: 'usd-coin',
    coinmarketcapId: '3408',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/6319/large/USDC.png?1769615602',
  },
  {
    value: 'dai',
    symbol: 'DAI',
    label: 'DAI — Dai',
    coingeckoId: 'dai',
    coinmarketcapId: '4943',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/9956/large/Badge_Dai.png?1696509996',
  },
  {
    value: 'fdusd',
    symbol: 'FDUSD',
    label: 'FDUSD — First Digital USD',
    coingeckoId: 'first-digital-usd',
    coinmarketcapId: '26081',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/31079/large/FDUSD_icon_black.png?1731097953',
  },
  {
    value: 'usde',
    symbol: 'USDe',
    label: 'USDe — Ethena USDe',
    coingeckoId: 'ethena-usde',
    coinmarketcapId: '29470',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/33613/large/usde.png?1733810059',
  },
];

const MOCK_CRYPTOS: Record<string, CryptoOption> = {
  bitcoin: {
    name: 'Bitcoin',
    symbol: 'BTC',
    coingeckoId: 'bitcoin',
    coinmarketcapId: '1',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
  },
  ethereum: {
    name: 'Ethereum',
    symbol: 'ETH',
    coingeckoId: 'ethereum',
    coinmarketcapId: '1027',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
  },
  solana: {
    name: 'Solana',
    symbol: 'SOL',
    coingeckoId: 'solana',
    coinmarketcapId: '5426',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/4128/large/solana.png?1718769756',
  },
  binancecoin: {
    name: 'BNB',
    symbol: 'BNB',
    coingeckoId: 'binancecoin',
    coinmarketcapId: '1839',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/825/large/bnb-icon2_2x.png?1696501970',
  },
  ripple: {
    name: 'XRP',
    symbol: 'XRP',
    coingeckoId: 'ripple',
    coinmarketcapId: '52',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png?1696501442',
  },
  cardano: {
    name: 'Cardano',
    symbol: 'ADA',
    coingeckoId: 'cardano',
    coinmarketcapId: '2010',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/975/large/cardano.png?1696502090',
  },
  dogecoin: {
    name: 'Dogecoin',
    symbol: 'DOGE',
    coingeckoId: 'dogecoin',
    coinmarketcapId: '74',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/5/large/dogecoin.png?1696501409',
  },
  chainlink: {
    name: 'Chainlink',
    symbol: 'LINK',
    coingeckoId: 'chainlink',
    coinmarketcapId: '1975',
    imageUrl: 'https://coin-images.coingecko.com/coins/images/877/large/Chainlink_Logo_500.png?1760023405',
  },
};

const MOCK_EXCHANGE_CRYPTOS: Record<string, readonly string[]> = {
  Binance: ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'dogecoin', 'chainlink'],
  Coinbase: ['bitcoin', 'ethereum', 'solana', 'ripple', 'cardano', 'dogecoin', 'chainlink'],
  Kraken: ['bitcoin', 'ethereum', 'solana', 'ripple', 'cardano', 'dogecoin', 'chainlink'],
  OKX: ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'cardano', 'dogecoin'],
  Bybit: ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'cardano', 'chainlink'],
  KuCoin: ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'dogecoin', 'chainlink'],
  'Gate.io': ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'cardano', 'dogecoin'],
  Bitfinex: ['bitcoin', 'ethereum', 'solana', 'ripple', 'cardano', 'chainlink'],
};

export function getMockExchangeCryptos(exchange: string): CryptoOption[] {
  return (MOCK_EXCHANGE_CRYPTOS[exchange] ?? []).map((id) => MOCK_CRYPTOS[id]);
}

export function createFeeAssetOption(label: string, coingeckoId: string, coinmarketcapId: string): FeeAssetOption {
  return {
    value: `${coingeckoId}:${coinmarketcapId}`,
    label,
    coingeckoId,
    coinmarketcapId,
  };
}

export function addUniqueFeeAssetOption(options: FeeAssetOption[], option: FeeAssetOption) {
  if (!option.coingeckoId || !option.coinmarketcapId || options.some(({ value }) => value === option.value)) {
    return;
  }

  options.push(option);
}
