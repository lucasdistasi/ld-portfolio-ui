export interface TotalBalancesResponse {
  data: TotalBalancesData;
  cachedAt: string;
}

interface TotalBalancesData {
  gold: AssetBalance;
  cedears: AssetBalance;
  crypto: AssetBalance;
  all: AssetBalance;
}

interface AssetBalance {
  balance: number;
  netChange24h: number;
  percentChange24h: number;
}
