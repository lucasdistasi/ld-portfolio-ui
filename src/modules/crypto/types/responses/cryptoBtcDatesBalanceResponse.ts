export interface CryptoBtcDatesBalanceResponse {
  balances: CryptoBtcDateBalanceResponse[];
  percentageChange: number | null;
  absoluteChange: string | null;
}

export interface CryptoBtcDateBalanceResponse {
  date: string;
  balance: string | null;
}
