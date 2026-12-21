import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { DistributionChart, type DistributionEntry } from './DistributionChart';

const tooltipState = vi.hoisted(() => ({
  active: true,
  payload: [] as unknown[],
}));

vi.mock('recharts', async (importOriginal) => {
  const recharts = await importOriginal<typeof import('recharts')>();
  const { createElement } = await import('react');
  const { disableRechartsAnimations } = await import('@/test/disableRechartsAnimations');

  return {
    ...disableRechartsAnimations(recharts),
    Tooltip: ({ content }: { content: React.ReactElement<Record<string, unknown>> }) => {
      const TooltipContent = content.type as React.ComponentType<Record<string, unknown>>;
      return createElement(TooltipContent, {
        ...content.props,
        active: tooltipState.active,
        payload: tooltipState.payload,
      });
    },
  };
});

const distributionEntry: DistributionEntry = {
  name: 'Bitcoin',
  ticker: 'BTC',
  value: 40,
  balanceUsd: '8000.00',
  color: '#f59e0b',
};

const othersEntry: DistributionEntry = {
  id: 'others',
  name: 'Others',
  value: 7.5,
  balanceUsd: '1500.00',
  aggregateCount: 4,
  color: '#94a3b8',
};

const percentageOnlyEntry: DistributionEntry = {
  name: 'Binance',
  value: 45,
  color: '#f59e0b',
};

describe('DistributionChart', () => {
  beforeEach(() => {
    tooltipState.active = true;
    tooltipState.payload = [{ payload: distributionEntry }];
    usePrivacyMode.setState({ isHidden: false });
  });

  it('shows only ticker and allocation in the list, with name, ticker, and USD balance in the tooltip', () => {
    render(<DistributionChart title="Crypto Distribution" data={[distributionEntry]} />);

    expect(screen.getByText('Bitcoin')).toBeInTheDocument();
    expect(screen.getByText('(BTC)')).toBeInTheDocument();
    expect(screen.getByText('BTC')).toBeInTheDocument();
    expect(screen.getByText('40.00%')).toBeInTheDocument();
    expect(screen.getByText('$8,000.00')).toBeInTheDocument();
    expect(screen.queryByText('USD balance')).not.toBeInTheDocument();
    expect(screen.queryByText('Allocation')).not.toBeInTheDocument();
  });

  it('keeps the adjacent list visible when the tooltip is inactive', () => {
    tooltipState.active = false;

    render(<DistributionChart title="Crypto Distribution" data={[distributionEntry]} />);

    expect(screen.getByText('BTC')).toBeInTheDocument();
    expect(screen.getByText('40.00%')).toBeInTheDocument();
    expect(screen.queryByText('Bitcoin')).not.toBeInTheDocument();
  });

  it('shows allocation in the tooltip for charts without USD balance data', () => {
    tooltipState.payload = [{ payload: percentageOnlyEntry }];

    render(<DistributionChart title="Platform Distribution" data={[percentageOnlyEntry]} />);

    expect(screen.getAllByText('45.00%')).toHaveLength(2);
    expect(screen.queryByText('$45.00')).not.toBeInTheDocument();
  });

  it('shows the Others count in the tooltip but not the label', () => {
    tooltipState.payload = [{ payload: othersEntry }];

    render(<DistributionChart title="Crypto Distribution" data={[distributionEntry, othersEntry]} />);

    expect(screen.getByText('Others')).toBeInTheDocument();
    expect(screen.getByText('Others (4)')).toBeInTheDocument();
    expect(screen.getByText('7.50%')).toBeInTheDocument();
    expect(screen.getByText('$1,500.00')).toBeInTheDocument();
    expect(screen.queryByText('4 cryptos')).not.toBeInTheDocument();
    expect(screen.queryByText('(OTHERS)')).not.toBeInTheDocument();
  });

  it('masks the tooltip USD balance while privacy mode is enabled', () => {
    usePrivacyMode.setState({ isHidden: true });

    render(<DistributionChart title="Crypto Distribution" data={[distributionEntry]} />);

    expect(screen.getByText('Hidden')).toBeInTheDocument();
    expect(screen.queryByText('$8,000.00')).not.toBeInTheDocument();
    expect(screen.getByText('40.00%')).toBeInTheDocument();
  });
});
