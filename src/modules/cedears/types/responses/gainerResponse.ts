export interface CedearTopGainerResponse {
  arsGainer: CedearSummary;
  usdGainer: CedearSummary;
}

interface CedearSummary {
  ticker: string;
  price: string;
  percentageLastDayChange: string;
  netLastDayChange: string;
}
