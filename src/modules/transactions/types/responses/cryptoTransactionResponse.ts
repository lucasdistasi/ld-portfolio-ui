export type CryptoTransactionType = 'BUY' | 'SELL';

export interface CryptoTransactionResponse {
  id: string;
  ticker: string;
  name: string;
  transactionType: CryptoTransactionType;
  netAmount: string;
  currency: string;
  exchange: string;
  date: string;
}
