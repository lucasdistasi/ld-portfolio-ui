import type { BrokerSummaryResponse } from './brokerResponse.ts';

export interface BrokerDetailsResponse {
  broker: BrokerSummaryResponse;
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
