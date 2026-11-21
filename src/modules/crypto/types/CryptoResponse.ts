export interface CryptoResponse {
  id: string;
  rank: number;
  name: string;
  ticker: string;
  price: number;
  change24h: number;
  change7d: number;
  change30d: number;
  averageBuyPrice: number;
  averageSellPrice: number;
  realizedPnl: number;
  realizedPnlPercentage: number;
  balance: number;
}
