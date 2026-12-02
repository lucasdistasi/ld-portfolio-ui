import type { FeeAssetOption, StablecoinOption } from './addTransactionDialog.types';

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

export function createFeeAssetOption(
  label: string,
  coingeckoId: string,
  coinmarketcapId: string,
  imageUrl?: string,
): FeeAssetOption {
  return {
    value: `${coingeckoId}:${coinmarketcapId}`,
    label,
    coingeckoId,
    coinmarketcapId,
    imageUrl: imageUrl ?? '/crypto-placeholder.svg',
  };
}

export function addUniqueFeeAssetOption(options: FeeAssetOption[], option: FeeAssetOption) {
  if (!option.coingeckoId || !option.coinmarketcapId || options.some(({ value }) => value === option.value)) {
    return;
  }

  options.push(option);
}
