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
  balance: string;
  netChange24h: string;
  percentChange24h: number;
}
