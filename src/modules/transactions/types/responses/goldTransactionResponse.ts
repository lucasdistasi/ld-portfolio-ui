export interface GoldTransactionResponse {
  id: string;
  itemId: string;
  arsPrice: number;
  usdPrice: number;
  currency: 'ARS' | 'USD';
  transactionType: 'BUY' | 'SELL';
  date: string;
}
