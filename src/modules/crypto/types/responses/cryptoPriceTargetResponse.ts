export interface CryptoPriceTargetResponse {
  id: string;
  crypto: {
    coinGeckoId: string;
    coinMarketCapId: number;
    name: string;
    symbol: string;
    image: string | null;
    price: {
      usd: string | null;
      btc: string | null;
    };
    valuationStatus?: 'UNAVAILABLE' | null;
  };
  targetPrice: {
    usd: string;
  };
  changeToTarget: {
    usd: string | null;
    percentage: number | null;
  };
}
