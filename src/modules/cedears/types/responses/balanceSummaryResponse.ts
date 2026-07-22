export interface BalanceSummaryResponse {
  totalBalance: TotalBalance;
  lastDayChange: LastDayPercentageChange;
  lastDayMoneyChange: LastDayMoneyChange;
}

interface TotalBalance {
  ars: string;
  usd: string;
}

interface LastDayPercentageChange {
  ars: number;
  usd: number;
}

interface LastDayMoneyChange {
  ars: string;
  usd: string;
}
