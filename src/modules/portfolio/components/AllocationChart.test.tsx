import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useGetPortfolioAllocation } from '@/modules/portfolio/hooks/useGetPortfolioAllocation';
import { tooltipState } from '@/test/mockRechartsTooltip';
import { AllocationChart } from './AllocationChart';

vi.mock('recharts', async (importOriginal) => {
  const { createRechartsTooltipMock } = await import('@/test/mockRechartsTooltip');
  return createRechartsTooltipMock(importOriginal);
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
