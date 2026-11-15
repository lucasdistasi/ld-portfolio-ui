export interface BrokerBalanceResponse {
  name: string;
  balance: {
    ars: string;
    usd: string;
  };
  percentage: {
    ars: number;
    usd: number;
  };
}
