import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StockFearAndGreedCard } from './StockFearAndGreedCard';

describe('StockFearAndGreedCard', () => {
  it('renders the index, source and formatted backend description', () => {
    render(
      <StockFearAndGreedCard
        data={{
          value: 75,
          description: 'extreme greed',
        }}
      />,
    );

    const card = screen.getByRole('group', { name: 'Stocks Fear & Greed Index' });
    expect(card).toHaveTextContent('Source: FearGreedMeter');
    expect(card).toHaveTextContent('75');
    expect(card).toHaveTextContent('EXTREME GREED');
  });

  it('renders em dashes in the theme foreground when the index is missing', () => {
    render(<StockFearAndGreedCard data={null} />);

    screen.getByRole('group', { name: 'Stocks Fear & Greed Index' });
    const missingValues = screen.getAllByText('—');

    expect(missingValues).toHaveLength(2);
    missingValues.forEach((value) => expect(value).toHaveClass('text-foreground'));
  });
});
