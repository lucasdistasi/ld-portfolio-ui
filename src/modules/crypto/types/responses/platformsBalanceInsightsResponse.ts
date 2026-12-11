export interface PlatformsBalanceInsightsResponse {
  platforms: PlatformBalanceInsightResponse[];
  valuation?: {
    complete: boolean;
    unpricedCryptoCount: number;
  };
}

export interface PlatformBalanceInsightResponse {
  id: string;
  name: string;
  type: string;
  balances: {
    usd: string | null;
  };
  allocationPercentage: number | null;
}
