export interface TransactionHoldingResponse {
  coinGeckoId: string;
  coinMarketCapId: number;
  name: string;
  ticker: string;
  image: string | null;
  holding: number;
}

export interface TransactionHoldingsResponse {
  sellableHoldings: TransactionHoldingResponse[];
  stablecoinHoldings: TransactionHoldingResponse[];
}
