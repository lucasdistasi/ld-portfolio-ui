export interface CryptoDetailsResponse {
  cryptoInfo: CryptoDetailsInfoResponse;
  quantity: string;
  balances: CryptoDetailsBalanceResponse;
  valuation?: CryptoDetailsValuationResponse | null;
  topPlatformsLimit: number;
  platforms: CryptoDetailsPlatformResponse[];
  others: CryptoDetailsOthersResponse | null;
}

export interface CryptoDetailsInfoResponse {
  coingeckoId: string;
  name: string | null;
  symbol: string | null;
  image: string | null;
  price: CryptoDetailsPriceResponse;
  valuationStatus?: 'UNAVAILABLE' | null;
}

export interface CryptoDetailsPriceResponse {
  usd: string | null;
  btc: string | null;
}

export interface CryptoDetailsBalanceResponse {
  usd: string | null;
  btc: string | null;
}

export interface CryptoDetailsValuationResponse {
  complete: boolean;
  unpricedCryptoCount: number;
}

export interface CryptoDetailsPlatformResponse {
  platformId: string;
  holdingId: string;
  platformName: string;
  quantity: string;
  balances: CryptoDetailsBalanceResponse;
  allocationPercentage: number | null;
}

export interface CryptoDetailsOthersResponse {
  name: string;
  quantity: string;
  balances: CryptoDetailsBalanceResponse;
  allocationPercentage: number | null;
  platformCount: number;
}
