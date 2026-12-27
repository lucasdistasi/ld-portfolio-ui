import type { FeeAssetOption, StablecoinOption } from './addTransactionDialog.types';
import { CRYPTO_IMAGES } from '../constants/cryptoImages';

export const STABLECOIN_OPTIONS: readonly StablecoinOption[] = [
  {
    value: 'usdt',
    symbol: 'USDT',
    label: 'USDT — Tether',
    coingeckoId: 'tether',
    coinmarketcapId: '825',
    imageUrl: CRYPTO_IMAGES.tether,
  },
  {
    value: 'usdc',
    symbol: 'USDC',
    label: 'USDC — USD Coin',
    coingeckoId: 'usd-coin',
    coinmarketcapId: '3408',
    imageUrl: CRYPTO_IMAGES.usdCoin,
  },
  {
    value: 'dai',
    symbol: 'DAI',
    label: 'DAI — Dai',
    coingeckoId: 'dai',
    coinmarketcapId: '4943',
    imageUrl: CRYPTO_IMAGES.dai,
  },
  {
    value: 'fdusd',
    symbol: 'FDUSD',
    label: 'FDUSD — First Digital USD',
    coingeckoId: 'first-digital-usd',
    coinmarketcapId: '26081',
    imageUrl: CRYPTO_IMAGES.firstDigitalUsd,
  },
  {
    value: 'usde',
    symbol: 'USDe',
    label: 'USDe — Ethena USDe',
    coingeckoId: 'ethena-usde',
    coinmarketcapId: '29470',
    imageUrl: CRYPTO_IMAGES.ethenaUsde,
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
