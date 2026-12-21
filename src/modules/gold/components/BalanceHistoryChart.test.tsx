import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HistoricalBalanceResponse } from '@/modules/gold/types/responses/historicalBalanceResponse';
import { useGetBalanceHistory } from '@/modules/gold/hooks/useGetBalanceHistory';
import { tooltipState } from '@/test/mockRechartsTooltip';
import { BalanceHistoryChart } from './BalanceHistoryChart';

vi.mock('recharts', async (importOriginal) => {
  const { createRechartsTooltipMock } = await import('@/test/mockRechartsTooltip');
  return createRechartsTooltipMock(importOriginal);
});

vi.mock('@/modules/gold/hooks/useGetBalanceHistory', () => ({
  useGetBalanceHistory: vi.fn(),
}));

describe('BalanceHistoryChart', () => {
  beforeEach(() => {
    tooltipState.active = true;
    tooltipState.payload = [{ value: 1234.5 }];
    tooltipState.label = 'Chart tooltip date';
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
