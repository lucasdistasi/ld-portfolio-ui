import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HistoricalBalanceResponse } from '@/modules/gold/types/responses/historicalBalanceResponse';
import { useGetBalanceHistory } from '@/modules/gold/hooks/useGetBalanceHistory';
import { BalanceHistoryChart } from './BalanceHistoryChart';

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
        label: 'Chart tooltip date',
      });
    },
  };
});

vi.mock('@/modules/gold/hooks/useGetBalanceHistory', () => ({
  useGetBalanceHistory: vi.fn(),
}));

describe('BalanceHistoryChart', () => {
  beforeEach(() => {
    tooltipState.active = true;
    tooltipState.payload = [{ value: 1234.5 }];
    vi.mocked(useGetBalanceHistory).mockReturnValue({
      data: {
        balances: [
          {
            date: '2026-11-07',
            balance: '1234.50',
          },
        ],
        percentageChange: 1,
        absoluteChange: '12.34',
      } satisfies HistoricalBalanceResponse,
      isLoading: false,
      error: null,
    } as ReturnType<typeof useGetBalanceHistory>);
  });

  it('formats the active chart tooltip', () => {
    render(<BalanceHistoryChart />);

    expect(screen.getByText('Chart tooltip date')).toBeInTheDocument();
    expect(screen.getByText('$1,234.50')).toBeInTheDocument();
  });

  it('does not render tooltip content while the chart tooltip is inactive', () => {
    tooltipState.active = false;

    render(<BalanceHistoryChart />);

    expect(screen.queryByText('$1,234.50')).not.toBeInTheDocument();
  });
});
