export interface DatesBalanceResponse {
  data: HistoricalBalanceResponse;
  cachedAt: string;
}

interface HistoricalBalanceResponse {
  balances: DateBalance[];
  percentChange: number;
  absoluteChange: string;
}

interface DateBalance {
  date: string;
  balance: string;
}
