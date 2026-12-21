import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BalanceByTypeResponse } from '@/modules/gold/types/responses/balanceByTypeResponse';
import { useGetBalanceByType } from '@/modules/gold/hooks/useGetBalanceByType';
import { AllocationDonut } from './AllocationDonut';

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

vi.mock('@/modules/gold/hooks/useGetBalanceByType', () => ({
  useGetBalanceByType: vi.fn(),
}));

describe('AllocationDonut', () => {
  beforeEach(() => {
    tooltipState.active = true;
    tooltipState.payload = [{ name: 'Tooltip Bars', value: 70, payload: { balance: '70000.00' } }];
    vi.mocked(useGetBalanceByType).mockReturnValue({
      data: {
        totalBalance: '100000.00',
        barsBalance: '70000.00',
        barsPercentage: '70.00',
        coinsBalance: '30000.00',
        coinsPercentage: '30.00',
      } satisfies BalanceByTypeResponse,
      isLoading: false,
      error: null,
    } as ReturnType<typeof useGetBalanceByType>);
  });

  it('renders allocations and the active chart tooltip', () => {
    render(<AllocationDonut />);

    expect(screen.getAllByText('70%')).toHaveLength(2);
    expect(screen.getByText('30%')).toBeInTheDocument();
    expect(screen.getByText('$100,000.00')).toBeInTheDocument();
    expect(screen.getAllByText('$70,000.00')).toHaveLength(2);
    expect(screen.getByText('Tooltip Bars')).toBeInTheDocument();
  });

  it('falls back to the empty state for a malformed API response', () => {
    vi.mocked(useGetBalanceByType).mockReturnValue({
      data: { totalBalance: '100000.00' },
      isLoading: false,
      error: null,
    } as ReturnType<typeof useGetBalanceByType>);

    render(<AllocationDonut />);

    expect(screen.getByText('Not enough data')).toBeInTheDocument();
  });

  it('does not render tooltip content while the chart tooltip is inactive', () => {
    tooltipState.active = false;

    render(<AllocationDonut />);

    expect(screen.queryByText('Tooltip Bars')).not.toBeInTheDocument();
  });
});
