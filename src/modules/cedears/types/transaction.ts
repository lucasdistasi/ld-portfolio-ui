export type TransactionType = 'BUY' | 'SELL';
export type CedearSortField = 'ticker' | 'name' | 'type' | 'quantity' | 'usdAmount' | 'arsAmount' | 'exchange' | 'date';
export type SortDir = 'asc' | 'desc';

export interface CedearTransaction {
  id: number;
  ticker: string;
  name: string;
  type: TransactionType;
  quantity: number;
  usdAmount: number;
  arsAmount: number;
  exchange: string;
  date: string;
  splitAdjusted: boolean;
}
