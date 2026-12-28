export interface CedearDetailsResponse {
  cedearInfo: {
    ticker: string;
    name: string;
    ratio: number;
    price: {
      ars: string;
      usd: string;
    };
    lastDayChange: {
      ars: number;
      usd: number;
    };
  };
  balance: {
    ars: string;
    usd: string;
  };
  brokers: {
    brokerId: string;
    name: string;
    quantity: number;
    balance: {
      ars: string;
      usd: string;
    };
    percentage: number;
  }[];
}
