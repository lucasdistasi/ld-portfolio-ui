export interface CedearChangesResponse {
  id: string;
  percentageChange24h: {
    ars: number;
    usd: number;
  };
  currentPrice: {
    ars: string | null;
    usd: string | null;
  };
}
