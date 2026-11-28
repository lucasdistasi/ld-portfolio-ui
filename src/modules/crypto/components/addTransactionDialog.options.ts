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
  { value: 'usdt', symbol: 'USDT', label: 'USDT — Tether', coingeckoId: 'tether', coinmarketcapId: '825' },
  { value: 'usdc', symbol: 'USDC', label: 'USDC — USD Coin', coingeckoId: 'usd-coin', coinmarketcapId: '3408' },
  { value: 'dai', symbol: 'DAI', label: 'DAI — Dai', coingeckoId: 'dai', coinmarketcapId: '4943' },
  {
    value: 'fdusd',
    symbol: 'FDUSD',
    label: 'FDUSD — First Digital USD',
    coingeckoId: 'first-digital-usd',
    coinmarketcapId: '26081',
  },
  { value: 'usde', symbol: 'USDe', label: 'USDe — Ethena USDe', coingeckoId: 'ethena-usde', coinmarketcapId: '29470' },
];

const MOCK_CRYPTOS: Record<string, CryptoOption> = {
  bitcoin: { name: 'Bitcoin', symbol: 'BTC', coingeckoId: 'bitcoin', coinmarketcapId: '1' },
  ethereum: { name: 'Ethereum', symbol: 'ETH', coingeckoId: 'ethereum', coinmarketcapId: '1027' },
  solana: { name: 'Solana', symbol: 'SOL', coingeckoId: 'solana', coinmarketcapId: '5426' },
  binancecoin: { name: 'BNB', symbol: 'BNB', coingeckoId: 'binancecoin', coinmarketcapId: '1839' },
  ripple: { name: 'XRP', symbol: 'XRP', coingeckoId: 'ripple', coinmarketcapId: '52' },
  cardano: { name: 'Cardano', symbol: 'ADA', coingeckoId: 'cardano', coinmarketcapId: '2010' },
  dogecoin: { name: 'Dogecoin', symbol: 'DOGE', coingeckoId: 'dogecoin', coinmarketcapId: '74' },
  chainlink: { name: 'Chainlink', symbol: 'LINK', coingeckoId: 'chainlink', coinmarketcapId: '1975' },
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
