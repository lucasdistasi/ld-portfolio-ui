import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FearGreedCard } from './FearGreedCard';

describe('FearGreedCard classifications', () => {
  it.each([
    [0, 'Unknown'],
    [24, 'Extreme Fear'],
    [25, 'Fear'],
    [44, 'Fear'],
    [45, 'Neutral'],
    [55, 'Neutral'],
    [56, 'Greed'],
    [74, 'Greed'],
    [75, 'Extreme Greed'],
  ])('classifies a value of %i as %s', (value, classification) => {
    render(<FearGreedCard title="Market mood" source="Test source" value={value} />);

    const card = screen.getByRole('group', { name: 'Market mood' });
    expect(card).toHaveTextContent('Source: Test source');
    expect(card).toHaveTextContent(classification);
  });
});
