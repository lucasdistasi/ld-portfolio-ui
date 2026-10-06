export interface TopAssetsByBalanceResponse {
  data: Assets[];
  cachedAt: string;
}

interface Assets {
  ticker: string;
  balance: string;
  allocation: number;
}
