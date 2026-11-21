export interface AssetChangeResponse {
  symbol: string;
  price: number | null;
  percentageChange: number | null;
}

export interface AssetChangesResponse {
  data: AssetChangeResponse[];
  cachedAt: string;
}
