import { describe, expect, it } from 'vitest';
import { sortByBalance } from './sortByBalance';

describe('sortByBalance', () => {
  it('sorts the selected currency without changing the response order', () => {
    const holdings = [
      {
        ticker: 'AAPL',
        balance: {
          ars: '8850000',
          usd: '5900',
        },
      },
      {
        ticker: 'MSFT',
        balance: {
          ars: '13470000',
          usd: '9000',
        },
      },
      {
        ticker: 'NVDA',
        balance: {
          ars: '13520000',
          usd: '8950',
        },
      },
      {
        ticker: 'SPY',
        balance: {
          ars: '15000000',
          usd: '10000',
        },
      },
      {
        ticker: 'KO',
        balance: {
          ars: '3000000',
          usd: '2000',
        },
      },
    ];

    expect(sortByBalance(holdings, (holding) => holding.balance.ars).map((holding) => holding.ticker)).toEqual([
      'SPY',
      'NVDA',
      'MSFT',
      'AAPL',
      'KO',
    ]);
    expect(sortByBalance(holdings, (holding) => holding.balance.usd).map((holding) => holding.ticker)).toEqual([
      'SPY',
      'MSFT',
      'NVDA',
      'AAPL',
      'KO',
    ]);
    expect(holdings.map((holding) => holding.ticker)).toEqual(['AAPL', 'MSFT', 'NVDA', 'SPY', 'KO']);
  });

  it('keeps Others last even when its balance is the largest', () => {
    const entries = [
      {
        ticker: 'Others',
        balance: '500.00',
      },
      {
        ticker: 'AAPL',
        balance: '100.00',
      },
      {
        ticker: 'MSFT',
        balance: '200.00',
      },
    ];

    expect(
      sortByBalance(
        entries,
        (entry) => entry.balance,
        (entry) => entry.ticker === 'Others',
      ).map((entry) => entry.ticker),
    ).toEqual(['MSFT', 'AAPL', 'Others']);
  });
});
