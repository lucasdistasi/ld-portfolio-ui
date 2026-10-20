import type { BrokerResponse } from './brokerResponse.ts';

export interface BrokerDetailsResponse {
  broker: BrokerResponse;
  balance: {
    ars: string;
    usd: string;
  };
  cedears: {
    ticker: string;
    quantity: number;
    balance: {
      ars: string;
      usd: string;
    };
    percentageAllocation: {
      ars: number;
      usd: number;
    };
  }[];
}
