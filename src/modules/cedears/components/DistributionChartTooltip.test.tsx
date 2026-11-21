import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DistributionChartTooltip } from './DistributionChartTooltip';

describe('DistributionChartTooltip', () => {
  it('renders nothing when inactive or when the payload is empty', () => {
    const { rerender, container } = render(
      <DistributionChartTooltip
        active={false}
        payload={[{ name: 'SPY', value: 12.34, payload: { balance: '1234.5' } }]}
      />,
    );

    expect(container).toBeEmptyDOMElement();

    rerender(<DistributionChartTooltip active payload={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('formats the allocation percentage and balance', () => {
    render(
      <DistributionChartTooltip active payload={[{ name: 'SPY', value: 12.34, payload: { balance: '1234.5' } }]} />,
    );

    expect(screen.getByText('SPY')).toBeInTheDocument();
    expect(screen.getByText('12.34%')).toBeInTheDocument();
    expect(screen.getByText('$1,234.50')).toBeInTheDocument();
  });
});
