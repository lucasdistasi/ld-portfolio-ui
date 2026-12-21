import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useGetPortfolioAllocation } from '@/modules/portfolio/hooks/useGetPortfolioAllocation';
import { AllocationChart } from './AllocationChart';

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

vi.mock('@/modules/portfolio/hooks/useGetPortfolioAllocation', () => ({
  useGetPortfolioAllocation: vi.fn(),
}));

describe('AllocationChart', () => {
  beforeEach(() => {
    tooltipState.active = true;
    tooltipState.payload = [{ name: 'Crypto', value: 50 }];
    vi.mocked(useGetPortfolioAllocation).mockReturnValue({
      data: { crypto: 50, cedears: 30, gold: 20 },
      isLoading: false,
      error: null,
    } as ReturnType<typeof useGetPortfolioAllocation>);
  });

  it('renders chart tooltip allocation details', () => {
    render(<AllocationChart />);

    expect(screen.getAllByText('Crypto')).toHaveLength(2);
    expect(screen.getAllByText('50%')).toHaveLength(2);
  });

  it('omits tooltip content while the chart tooltip is inactive', () => {
    tooltipState.active = false;

    render(<AllocationChart />);

    expect(screen.getByText('Crypto')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
  });
});
