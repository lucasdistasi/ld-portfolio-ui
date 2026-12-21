import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarketTicker } from './MarketTicker';

describe('MarketTicker', () => {
  it('renders multiple currencies and their corresponding price changes', () => {
    render(
      <MarketTicker
        ariaLabel="CEDEAR price changes"
        assets={[
          {
            id: 'spy',
            symbol: 'SPY',
            quotes: [
              {
                currency: 'USD',
                price: '6.00',
                percentageChange: -0.5,
                showCurrencyCode: true,
              },
              {
                currency: 'ARS',
                price: '600.00',
                percentageChange: 1.25,
                showCurrencyCode: true,
              },
            ],
          },
        ]}
      />,
    );

    const ticker = screen.getByRole('group', { name: 'CEDEAR price changes' });

    expect(within(ticker).getAllByText('SPY').length).toBeGreaterThan(0);
    expect(ticker).toHaveTextContent('USD');
    expect(ticker).toHaveTextContent('$6.00');
    expect(ticker).toHaveTextContent('-0.50%');
    expect(ticker).toHaveTextContent('ARS');
    expect(ticker).toHaveTextContent('600,00');
    expect(ticker).toHaveTextContent('+1.25%');
  });

  it('shows placeholders for missing and non-finite prices or changes', () => {
    render(
      <MarketTicker
        ariaLabel="Crypto price changes"
        assets={[
          {
            id: 'unknown-crypto',
            symbol: 'UNKNOWN',
            quotes: [
              {
                currency: 'USD',
                price: null,
                percentageChange: null,
              },
            ],
          },
          {
            id: 'small-price',
            symbol: 'SMALL',
            quotes: [
              {
                currency: 'USD',
                price: '0.00001234',
                percentageChange: Number.NaN,
              },
            ],
          },
        ]}
      />,
    );

    const ticker = screen.getByRole('group', { name: 'Crypto price changes' });

    expect(ticker).toHaveTextContent('—');
    expect(ticker).toHaveTextContent('$0.00001234');
  });
});
