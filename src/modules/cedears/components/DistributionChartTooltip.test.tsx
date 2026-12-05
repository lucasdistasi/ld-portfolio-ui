import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { DistributionChartTooltip } from './DistributionChartTooltip';

const payload = [
  {
    name: 'SPY',
    value: 12.34,
    payload: {
      balance: '1234.5',
    },
  },
];

describe('DistributionChartTooltip', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('renders nothing when inactive or when the payload is empty', () => {
    const { rerender, container } = render(<DistributionChartTooltip active={false} payload={payload} />);

    expect(container).toBeEmptyDOMElement();

    rerender(<DistributionChartTooltip active payload={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('formats the allocation percentage and balance', () => {
    render(<DistributionChartTooltip active payload={payload} />);

    expect(screen.getByText('SPY')).toBeInTheDocument();
    expect(screen.getByText('12.34%')).toBeInTheDocument();
    expect(screen.getByText('$1,234.50')).toBeInTheDocument();
  });

  it('masks balance amounts but keeps allocation percentages visible', () => {
    act(() => usePrivacyMode.getState().toggle());
    render(<DistributionChartTooltip active payload={payload} />);

    expect(screen.getByText('12.34%')).toBeInTheDocument();
    expect(screen.getByText('Hidden')).toBeInTheDocument();
    expect(screen.queryByText('$1,234.50')).not.toBeInTheDocument();
  });
});
