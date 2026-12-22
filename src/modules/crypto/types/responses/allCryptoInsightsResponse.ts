export interface AllCryptoInsightsResponse {
  balances: {
    usd: string | null;
  };
  valuation?: {
    complete: boolean;
    unpricedCryptoCount: number;
  } | null;
  cryptos: AllCryptoInsightResponse[];
}

export interface AllCryptoInsightResponse {
  coingeckoId: string;
  name: string | null;
  symbol: string | null;
  image: string | null;
  quantity: string;
  price: {
    usd: string | null;
    btc: string | null;
  };
  balances: {
    usd: string | null;
  };
  allocationPercentage: number | null;
  priceChange: {
    changePercentageIn24h: number;
    changePercentageIn7d: number;
    changePercentageIn30d: number;
  } | null;
  historicalSummary: {
    averageBuySellPrice: {
      averageBuyPrice: string;
      averageSellPrice: string;
    };
    historicalPnl: {
      realizedNet: string;
      realizedPct: string;
      unrealizedNet: string;
      unrealizedPct: string;
    };
  } | null;
  valuationStatus?: 'UNAVAILABLE' | null;
}
