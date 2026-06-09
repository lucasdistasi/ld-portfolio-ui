import type { LatestTransactionsResponse } from '@/modules/transactions/types/responses/latestTransactionsResponse.ts';
import { transactionServiceApi } from '@/modules/transactions/api/client.ts';

const MOCKED_DATA: LatestTransactionsResponse[] = [
  {
    asset: 'CEDEAR',
    ticker: 'MELI',
    quantity: '10',
    transactionType: 'SELL',
    platform: 'BALANZ',
    unitPrice: '52000',
    totalPrice: '520000',
    date: '2026-04-01T14:00:00',
  },
  {
    asset: 'CRYPTO',
    ticker: 'SOL',
    name: 'Solana',
    quantity: '25',
    transactionType: 'SELL',
    platform: 'BINANCE',
    unitPrice: '180',
    totalPrice: '4500',
    date: '2026-03-20T11:05:22',
  },
  {
    asset: 'GOLD',
    transactionType: 'SELL',
    totalPrice: '500',
    date: '2026-03-01',
  },
  {
    asset: 'CEDEAR',
    ticker: 'AAPL',
    quantity: '30',
    transactionType: 'BUY',
    platform: 'BALANZ',
    unitPrice: '28500',
    totalPrice: '855000',
    date: '2026-02-15T15:30:00',
  },
  {
    asset: 'CRYPTO',
    ticker: 'ETH',
    name: 'Ethereum',
    quantity: '3.2',
    transactionType: 'BUY',
    platform: 'BINANCE',
    unitPrice: '2200',
    totalPrice: '7040',
    date: '2026-02-10T09:45:12',
  },
  {
    asset: 'CRYPTO',
    ticker: 'BTC',
    name: 'Bitcoin',
    quantity: '0.5',
    transactionType: 'BUY',
    platform: 'BINANCE',
    unitPrice: '40000',
    totalPrice: '20000',
    date: '2026-01-05T21:12:35',
  },
  {
    asset: 'CEDEAR',
    ticker: 'SPY',
    quantity: '50',
    transactionType: 'BUY',
    platform: 'BALANZ',
    unitPrice: '19000',
    totalPrice: '950000',
    date: '2026-01-05T13:20:45',
  },
  {
    asset: 'GOLD',
    transactionType: 'BUY',
    totalPrice: '1000',
    date: '2026-01-05',
  },
];

export const getLatestTransactions = async (mocked: boolean = true) => {
  if (mocked) {
    return MOCKED_DATA;
  } else {
    const response = await transactionServiceApi.get<
      LatestTransactionsResponse[]
    >('/api/latest-transactions');
    return response.data;
  }
};
