import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BrokerDetailsResponse } from '@/modules/cedears/types/responses/brokerDetailsResponse';
import { BrokerCedearsDistributionChart } from './BrokerCedearsDistributionChart';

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

const cedears: BrokerDetailsResponse['cedears'] = [
  {
    ticker: 'AAA',
    quantity: 1,
    balance: {
      ars: '100.00',
      usd: '10.00',
    },
    percentageAllocation: {
      ars: 25,
      usd: 40,
    },
  },
  {
    ticker: 'BBB',
    quantity: 2,
    balance: {
      ars: '300.00',
      usd: '20.00',
    },
    percentageAllocation: {
      ars: 75,
      usd: 60,
    },
  },
];

describe('BrokerCedearsDistributionChart', () => {
  beforeEach(() => {
    tooltipState.active = true;
    tooltipState.payload = [{ name: 'Chart ticker', value: 12.34 }];
  });

  it('shows sorted allocation values and reports currency changes', async () => {
    const user = userEvent.setup();
    const onCurrencyChange = vi.fn();
    const { rerender } = render(
      <BrokerCedearsDistributionChart cedears={cedears} currency="ARS" onCurrencyChange={onCurrencyChange} />,
    );

    expect(screen.getByText('BBB')).toBeInTheDocument();
    expect(screen.getByText('75.0%')).toBeInTheDocument();
    expect(screen.getByText('AAA')).toBeInTheDocument();
    expect(screen.getByText('25.0%')).toBeInTheDocument();
    expect(screen.getByText('12.3%')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'USD' }));
    expect(onCurrencyChange).toHaveBeenCalledWith('USD');

    rerender(<BrokerCedearsDistributionChart cedears={cedears} currency="USD" onCurrencyChange={onCurrencyChange} />);
    expect(screen.getByText('60.0%')).toBeInTheDocument();
    expect(screen.getByText('40.0%')).toBeInTheDocument();
  });

  it('does not show a tooltip while the chart tooltip is inactive', () => {
    tooltipState.active = false;

    render(<BrokerCedearsDistributionChart cedears={cedears} currency="ARS" onCurrencyChange={vi.fn()} />);

    expect(screen.queryByText('12.3%')).not.toBeInTheDocument();
  });
});
