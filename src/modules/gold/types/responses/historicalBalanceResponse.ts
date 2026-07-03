export interface HistoricalBalanceResponse {
  balances: DateBalance[];
  percentageChange: number;
  absoluteChange: string;
}

export interface DateBalance {
  date: string;
  balance: string;
}
