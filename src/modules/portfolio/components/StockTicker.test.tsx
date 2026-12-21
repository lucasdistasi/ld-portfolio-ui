import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AssetChangeResponse } from '@/modules/portfolio/types/responses/assetChangesResponse';
import { StockTicker } from './StockTicker';

class MockResizeObserver {
  static instances: MockResizeObserver[] = [];
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();

  constructor(_callback: ResizeObserverCallback) {
    MockResizeObserver.instances.push(this);
  }
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  MockResizeObserver.instances = [];
});

describe('StockTicker', () => {
  it('renders positive, negative, zero, and unavailable asset changes', () => {
    const assets: AssetChangeResponse[] = [
      { symbol: 'UP', price: 10.5, percentageChange: 1.25 },
      { symbol: 'DOWN', price: 25, percentageChange: -2.5 },
      { symbol: 'FLAT', price: 0, percentageChange: 0 },
      { symbol: 'UNKNOWN', price: null, percentageChange: null },
    ];

    render(<StockTicker assets={assets} />);

    const ticker = screen.getByRole('group', { name: 'Portfolio asset price changes' });
    expect(within(ticker).getAllByText('$10.50').length).toBeGreaterThan(0);
    expect(within(ticker).getAllByText('+1.25%').length).toBeGreaterThan(0);
    expect(within(ticker).getAllByText('$25.00').length).toBeGreaterThan(0);
    expect(within(ticker).getAllByText('-2.50%').length).toBeGreaterThan(0);
    expect(within(ticker).getAllByText('0.00%').length).toBeGreaterThan(0);
    expect(within(ticker).getAllByText('—').length).toBeGreaterThan(0);
  });

  it('renders nothing when there are no assets', () => {
    const { container } = render(<StockTicker assets={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('measures ticker width and disconnects its observer on unmount', () => {
    const assets = [
      {
        symbol: 'AAA',
        price: 1,
        percentageChange: 1,
      },
      {
        symbol: 'BBB',
        price: 2,
        percentageChange: -1,
      },
    ];

    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(650);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1300);

    const { container, unmount } = render(<StockTicker assets={assets} />);

    const track = container.querySelector('.market-ticker-track');
    expect(track).toHaveStyle({ animationDuration: '20s' });
    expect(
      container.querySelectorAll('.market-ticker-track > .market-ticker-half:first-child .market-ticker-symbol'),
    ).toHaveLength(4);
    expect(MockResizeObserver.instances[0]?.observe).toHaveBeenCalledWith(container.querySelector('.group'));

    unmount();
    expect(MockResizeObserver.instances[0]?.disconnect).toHaveBeenCalledOnce();
  });
});
