export interface CryptoChangesResponse {
  valuation?: {
    complete: boolean;
    unpricedCryptoCount: number;
  };
  cryptos: CryptoChangeResponse[];
}

export interface CryptoChangeResponse {
  coingeckoId: string;
  symbol: string | null;
  price: string | null;
  percentageChange: number | null;
  valuationStatus?: 'UNAVAILABLE';
}
