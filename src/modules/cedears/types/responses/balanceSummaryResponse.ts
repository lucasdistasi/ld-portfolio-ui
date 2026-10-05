export interface BalanceSummaryResponse {
  balance: Balance;
  netChange24h: Balance;
  percentChange24h: PercentageChange;
}

interface Balance {
  ars: string;
  usd: string;
}

interface PercentageChange {
  ars: number;
  usd: number;
}
