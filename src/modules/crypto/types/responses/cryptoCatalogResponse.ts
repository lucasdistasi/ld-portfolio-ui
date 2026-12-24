export interface CryptoCatalogResponse {
  cryptos: CryptoCatalogCryptoResponse[];
}

export interface CryptoCatalogCryptoResponse {
  coinGeckoId: string;
  coinMarketCapId: number;
  name: string | null;
  ticker: string | null;
  image: string | null;
}
