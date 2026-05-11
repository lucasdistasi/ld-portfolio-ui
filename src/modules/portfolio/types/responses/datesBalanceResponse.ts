export interface DatesBalanceResponse {
  data: DateBalance[];
  cachedAt: string;
}

interface DateBalance {
  date: string;
  balance: string;
}
