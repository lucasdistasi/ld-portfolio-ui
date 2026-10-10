export interface StockTickerQuote {
  symbol: string;
  price: number;
  percentageChange: number;
}

export type StockTickerResponse = StockTickerQuote[];
