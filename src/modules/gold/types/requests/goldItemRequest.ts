export interface GoldTransactionRequest {
  grams: number;
  karat: number;
  arsPrice: number;
  usdPrice: number;
  currency: 'ARS' | 'USD';
  transactionType: 'BUY' | 'SELL';
  date: string;
  description: string;
  type: 'BAR' | 'COIN';
  vaultId: string;
  supplier: string;
}
