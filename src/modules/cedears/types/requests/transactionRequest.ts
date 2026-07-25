export interface TransactionRequest {
  ticker: string;
  quantity: number;
  type: 'BUY' | 'SELL';
  subtotal: number;
  taxes: Record<string, number>;
  brokerId: string;
  date: string;
}
