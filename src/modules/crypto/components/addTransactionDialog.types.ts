export interface FormState {
  // Crypto IDs (populated from platform holdings, or entered manually for "Other")
  coingeckoId: string;
  coinmarketcapId: string;
  cryptoSelection: string;
  // Stablecoin IDs (populated from platform holdings, or entered manually for "Other")
  stablecoinCoingeckoId: string;
  stablecoinCoinmarketcapId: string;
  stablecoinSelection: string;
  // Trade
  quantity: string;
  totalAmount: string;
  unitPrice: string;
  feeAssetSelection: string;
  feeCoingeckoId: string;
  feeCoinmarketcapId: string;
  feeAmount: string;
  feeDeductedFromReceivedAmount: boolean;
  // Meta
  transactionType: string;
  exchange: string;
  platformId: string;
  date: string;
}

export type FieldErrors = Partial<Record<keyof FormState, string>>;

export interface CryptoOption {
  name: string;
  symbol: string;
  coingeckoId: string;
  coinmarketcapId: string;
  imageUrl?: string;
}

export interface StablecoinOption {
  value: string;
  symbol: string;
  label: string;
  coingeckoId: string;
  coinmarketcapId: string;
  imageUrl: string;
}

export interface FeeAssetOption {
  value: string;
  label: string;
  coingeckoId: string;
  coinmarketcapId: string;
  imageUrl: string;
}

export type DialogStep = 1 | 2 | 3 | 4;
