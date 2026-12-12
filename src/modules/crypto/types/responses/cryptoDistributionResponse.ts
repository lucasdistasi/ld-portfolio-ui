export interface CryptoDistributionResponse {
  balances: CryptoDistributionBalanceResponse;
  valuation?: CryptoDistributionValuationResponse;
  topCryptosLimit: number;
  cryptos: CryptoDistributionCryptoResponse[];
  others: CryptoDistributionOthersResponse | null;
}

export interface CryptoDistributionCryptoResponse {
  coingeckoId: string;
  name: string;
  symbol: string;
  image: string | null;
  balances: CryptoDistributionBalanceResponse;
  allocationPercentage: number;
}

export interface CryptoDistributionOthersResponse {
  name: string;
  balances: CryptoDistributionBalanceResponse;
  allocationPercentage: number;
  cryptoCount: number;
}

export interface CryptoDistributionBalanceResponse {
  usd: string | null;
}

export interface CryptoDistributionValuationResponse {
  complete: boolean;
  unpricedCryptoCount: number;
}
