import { describe, expect, it } from 'vitest';
import type { Transaction } from '@/modules/crypto/types/transaction';
import {
  filterAndSortTransactions,
  type TransactionFilters,
  type TransactionSort,
} from '@/modules/crypto/utils/filterAndSortTransactions';

const transactions: Transaction[] = [
  {
    id: 1,
    ticker: 'BTC',
    name: 'Bitcoin',
    type: 'BUY',
    netAmount: 100,
    exchange: 'Coinbase',
    date: '2026-01-01',
  },
  {
    id: 2,
    ticker: 'ETH',
    name: 'Ethereum',
    type: 'SELL',
    netAmount: 200,
    exchange: 'Kraken',
    date: '2026-01-02',
  },
  {
    id: 3,
    ticker: 'SOL',
    name: 'Solana',
    type: 'BUY',
    netAmount: 300,
    exchange: 'Binance',
    date: '2026-01-03',
  },
  {
    id: 4,
    ticker: 'BTC',
    name: 'Bitcoin Cash',
    type: 'BUY',
    netAmount: 400,
    exchange: 'Binance',
    date: '2026-01-04',
  },
];

const emptyFilters: TransactionFilters = {
  ticker: '',
  name: '',
  type: 'ALL',
  amountMin: '',
  amountMax: '',
  exchange: '',
  dateFrom: '',
  dateTo: '',
};

const defaultSort: TransactionSort = { field: 'date', dir: 'desc' };

function selectIds(filters: Partial<TransactionFilters> = {}, sort = defaultSort): number[] {
  return filterAndSortTransactions(transactions, { ...emptyFilters, ...filters }, sort).map(({ id }) => id);
}

describe('filterAndSortTransactions', () => {
  it('returns all transactions in descending date order when no filters are applied', () => {
    expect(selectIds()).toEqual([4, 3, 2, 1]);
  });

  it('matches ticker, name, and exchange without regard to case', () => {
    expect(selectIds({ ticker: 'btc' })).toEqual([4, 1]);
    expect(selectIds({ name: 'COIN' })).toEqual([4, 1]);
    expect(selectIds({ exchange: 'bIn' })).toEqual([4, 3]);
  });

  it('filters by transaction type', () => {
    expect(selectIds({ type: 'SELL' })).toEqual([2]);
  });

  it('treats minimum and maximum amount bounds as inclusive', () => {
    expect(selectIds({ amountMin: '200', amountMax: '300' })).toEqual([3, 2]);
  });

  it('treats the date range endpoints as inclusive', () => {
    expect(selectIds({ dateFrom: '2026-01-02', dateTo: '2026-01-03' })).toEqual([3, 2]);
  });

  it('supports a range with only a start or only an end date', () => {
    expect(selectIds({ dateFrom: '2026-01-04' })).toEqual([4]);
    expect(selectIds({ dateTo: '2026-01-01' })).toEqual([1]);
  });

  it('combines multiple filter criteria', () => {
    expect(
      selectIds({
        ticker: 'BTC',
        name: 'bitcoin',
        type: 'BUY',
        amountMin: '300',
        amountMax: '400',
        exchange: 'binance',
        dateFrom: '2026-01-04',
        dateTo: '2026-01-04',
      }),
    ).toEqual([4]);
  });

  it('returns an empty result when no transaction matches', () => {
    expect(selectIds({ ticker: 'DOGE' })).toEqual([]);
  });

  it.each([
    ['ticker', [1, 4, 2, 3], [3, 2, 1, 4]],
    ['name', [1, 4, 2, 3], [3, 2, 4, 1]],
    ['type', [1, 3, 4, 2], [2, 1, 3, 4]],
    ['netAmount', [1, 2, 3, 4], [4, 3, 2, 1]],
    ['exchange', [3, 4, 1, 2], [2, 1, 3, 4]],
    ['date', [1, 2, 3, 4], [4, 3, 2, 1]],
  ] as const)('sorts by %s in both directions', (field, ascendingIds, descendingIds) => {
    expect(selectIds({}, { field, dir: 'asc' })).toEqual(ascendingIds);
    expect(selectIds({}, { field, dir: 'desc' })).toEqual(descendingIds);
  });

  it('does not mutate the supplied transaction list', () => {
    const original = [...transactions];

    filterAndSortTransactions(transactions, emptyFilters, { field: 'ticker', dir: 'asc' });

    expect(transactions).toEqual(original);
  });
});
