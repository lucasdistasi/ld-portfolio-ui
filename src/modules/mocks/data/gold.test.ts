import { describe, expect, it } from 'vitest';
import { goldItems } from './gold.ts';
import { goldTransactionSeeds } from './goldTransactionSeeds.ts';

describe('gold mock unrealized PnL', () => {
  const transactionByItemId = new Map<string, (typeof goldTransactionSeeds)[number]>(
    goldTransactionSeeds.map((transaction) => [transaction.itemId, transaction]),
  );

  it('matches each item’s current price against its USD purchase cost', () => {
    const itemsWithPnl = goldItems.filter((item) => item.unrealizedPnl !== null);

    expect(goldItems.filter((item) => item.unrealizedPnl === null)).toHaveLength(3);

    for (const item of itemsWithPnl) {
      const transaction = transactionByItemId.get(item.id);
      expect(transaction).toBeDefined();

      const netPnl = Number(item.price) - transaction!.usdPrice;
      expect(item.unrealizedPnl?.netUnrealizedPnl).toBe(netPnl.toFixed(2));
      expect(item.unrealizedPnl?.percentageUnrealizedPnl).toBe(((netPnl / transaction!.usdPrice) * 100).toFixed(4));
    }
  });

  it('includes positive, zero, and negative PnL examples', () => {
    const netPnls = goldItems.flatMap((item) =>
      item.unrealizedPnl ? [Number(item.unrealizedPnl.netUnrealizedPnl)] : [],
    );

    expect(netPnls.some((pnl) => pnl > 0)).toBe(true);
    expect(netPnls.some((pnl) => pnl === 0)).toBe(true);
    expect(netPnls.some((pnl) => pnl < 0)).toBe(true);
  });
});
