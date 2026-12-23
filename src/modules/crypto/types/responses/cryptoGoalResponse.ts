export interface CryptoGoalResponse {
  id: string;
  crypto: {
    coinGeckoId: string;
    coinMarketCapId: number;
    name: string;
    symbol: string;
    image: string | null;
    valuationStatus?: 'UNAVAILABLE' | null;
  };
  targetQuantity: string;
  currentQuantity: string;
  completionPercentage: number;
  remainingQuantity: string;
  remainingValue: {
    usd: string | null;
  };
}
