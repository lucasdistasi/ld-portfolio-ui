export interface CryptoInsightsSummaryResponse {
  balances: {
    total: {
      usd: string | null;
      btc: string | null;
    };
    liquidity: string | null;
  };
  change24h: {
    usd: CurrencyChangeResponse | null;
    btc: CurrencyChangeResponse | null;
  };
  topPerformers24h: {
    best: TopPerformerResponse | null;
    worst: TopPerformerResponse | null;
  };
  valuation?: {
    complete: boolean;
    unpricedCryptoCount: number;
  };
}

interface CurrencyChangeResponse {
  amount: string;
  percentage: number;
}

export interface TopPerformerResponse {
  id: string;
  name: string;
  symbol: string;
  image: string | null;
  price: {
    usd: string | null;
  };
  change24h: {
    percentage: number;
  };
}
