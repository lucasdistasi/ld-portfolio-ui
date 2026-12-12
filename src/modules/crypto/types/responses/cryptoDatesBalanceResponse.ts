export interface CryptoDatesBalanceResponse {
  balances: CryptoDateBalanceResponse[];
  percentageChange: number;
  absoluteChange: string;
}

export interface CryptoDateBalanceResponse {
  date: string;
  balance: string;
}
