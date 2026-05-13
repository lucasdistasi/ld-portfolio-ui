export type TransactionType = 'BUY' | 'SELL';
export type TransactionSortField =
  | 'ticker'
  | 'name'
  | 'type'
  | 'netAmount'
  | 'exchange'
  | 'date';
export type SortDir = 'asc' | 'desc';

export interface Transaction {
  id: number;
  ticker: string;
  name: string;
  type: TransactionType;
  netAmount: number;
  exchange: string;
  date: string; // ISO date string
}
