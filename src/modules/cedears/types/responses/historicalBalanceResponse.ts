export interface HistoricalBalanceResponse {
  balances: DateBalanceEntry[];
  change: BalanceChange;
  priceDifference: PriceDifference;
}

interface DateBalanceEntry {
  date: string;
  balance: Balance;
}

interface Balance {
  ars: string;
  usd: string;
}

interface BalanceChange {
  arsChange: number;
  usdChange: number;
}

interface PriceDifference {
  arsDifference: string;
  usdDifference: string;
}
