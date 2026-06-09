export interface LatestTransactionsResponse {
  asset: AssetType;
  ticker?: string | null;
  name?: string | null;
  quantity?: string | null;
  transactionType: TransactionType;
  platform?: string | null;
  unitPrice?: string | null;
  totalPrice: string;
  date: string;
}

type TransactionType = 'BUY' | 'SELL';

type AssetType = 'CRYPTO' | 'CEDEAR' | 'GOLD';
