export interface PlatformDetailsResponse {
  platformInfo: PlatformDetailsInfoResponse;
  balances: PlatformDetailsBalanceResponse;
  valuation?: PlatformDetailsValuationResponse | null;
  topCryptosLimit: number;
  cryptos: PlatformDetailsCryptoResponse[];
  others: PlatformDetailsOthersResponse | null;
}

export interface PlatformDetailsInfoResponse {
  id: string;
  name: string;
  type: string;
}

export interface PlatformDetailsBalanceResponse {
  usd: string | null;
  /** TODO - Optional future backend field, currently supplied by the MSW fixture only. */
  btc?: string | null;
}

export interface PlatformDetailsValuationResponse {
  complete: boolean;
  unpricedCryptoCount: number;
}

export interface PlatformDetailsCryptoResponse {
  holdingId: string;
  coingeckoId: string;
  name: string | null;
  symbol: string | null;
  image: string | null;
  quantity: string;
  balances: PlatformDetailsBalanceResponse;
  allocationPercentage: number | null;
  valuationStatus?: 'UNAVAILABLE' | null;
}

export interface PlatformDetailsOthersResponse {
  name: string;
  balances: PlatformDetailsBalanceResponse;
  allocationPercentage: number;
  cryptoCount: number;
}
