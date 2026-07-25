export interface CedearsInsightsResponse {
  ticker: string;
  quantity: number;
  percentage: number;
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
}
