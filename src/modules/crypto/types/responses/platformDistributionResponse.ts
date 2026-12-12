export interface PlatformDistributionResponse {
  balances: PlatformDistributionBalanceResponse;
  valuation?: PlatformDistributionValuationResponse;
  topPlatformsLimit: number;
  platforms: PlatformDistributionPlatformResponse[];
  others: PlatformDistributionOthersResponse | null;
}

export interface PlatformDistributionPlatformResponse {
  id: string;
  name: string;
  type: string;
  balances: PlatformDistributionBalanceResponse;
  allocationPercentage: number;
}

export interface PlatformDistributionOthersResponse {
  name: string;
  balances: PlatformDistributionBalanceResponse;
  allocationPercentage: number;
  platformCount: number;
}

export interface PlatformDistributionBalanceResponse {
  usd: string | null;
}

export interface PlatformDistributionValuationResponse {
  complete: boolean;
  unpricedCryptoCount: number;
}
