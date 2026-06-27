export interface GoldTransactionRequest {
  grams: number;
  karat: '22k' | '24k';
  arsPrice: number;
  usdPrice: number;
  currency: 'ARS' | 'USD';
  transactionType: 'BUY' | 'SELL';
  date: string;
  description: string;
  type: 'BAR' | 'COIN';
  supplierId: string;
}
