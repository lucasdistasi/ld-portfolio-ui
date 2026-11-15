export interface CedearsInsightsResponse {
  ticker: string;
  quantity: number;
  percentage: {
    ars: number;
    usd: number;
  };
  balance: {
    ars: string;
    usd: string;
  };
  currentPrice: {
    ars: string;
    usd: string;
  };
  lastDayPercentageChange: {
    ars: number;
    usd: number;
  };
  ratio: number;
  historicalSummary: {
    averageBuySellPrice: {
      averageBuyPrice: HistoricalAveragePrice | null;
      averageSellPrice: HistoricalAveragePrice | null;
    } | null;
    historicalPnl: {
      ars: HistoricalPnlByCurrency | null;
      usd: HistoricalPnlByCurrency | null;
    } | null;
  } | null;
}

interface HistoricalAveragePrice {
  ars: string | null;
  usd: string | null;
}

interface HistoricalPnlByCurrency {
  realizedNet: string | null;
  realizedPct: string | null;
  unrealizedNet: string | null;
  unrealizedPct: string | null;
}
