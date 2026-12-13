import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CryptoFearAndGreedCard } from './CryptoFearAndGreedCard';

describe('CryptoFearAndGreedCard', () => {
  it('renders each source and formats the backend descriptions', () => {
    render(
      <CryptoFearAndGreedCard
        data={[
          { source: 'CoinGecko', value: 27, description: 'fear' },
          { source: 'CoinMarketCap', value: 24, description: 'extreme fear' },
          { source: 'Alternative.me', value: 28, description: 'Fear' },
        ]}
      />,
    );

    const card = screen.getByRole('group', { name: 'Crypto Fear & Greed Index' });
    const coinGecko = within(card).getByText('CoinGecko').parentElement!;
    const coinMarketCap = within(card).getByText('CoinMarketCap').parentElement!;
    const alternativeMe = within(card).getByText('Alternative.me').parentElement!;

    expect(within(coinGecko).getByText('27')).toBeInTheDocument();
    expect(within(coinGecko).getByText('Fear')).toBeInTheDocument();
    expect(within(coinMarketCap).getByText('24')).toBeInTheDocument();
    expect(within(coinMarketCap).getByText('EXTREME FEAR')).toBeInTheDocument();
    expect(within(alternativeMe).getByText('28')).toBeInTheDocument();
    expect(within(alternativeMe).getByText('Fear')).toBeInTheDocument();
  });

  it('renders an em dash in the theme foreground when a source is missing', () => {
    render(
      <CryptoFearAndGreedCard
        data={[
          { source: 'CoinGecko', value: 27, description: 'Fear' },
          { source: 'CoinMarketCap', value: null, description: null },
          { source: 'Alternative.me', value: 28, description: 'Fear' },
        ]}
      />,
    );

    const card = screen.getByRole('group', { name: 'Crypto Fear & Greed Index' });
    const missingValues = within(card).getAllByText('—');

    expect(missingValues).toHaveLength(2);
    missingValues.forEach((value) => expect(value).toHaveClass('text-foreground'));
  });
});
