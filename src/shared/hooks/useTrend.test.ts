import { describe, expect, it } from 'vitest';
import { getTrend } from '@/shared/hooks/useTrend';

describe('getTrend', () => {
  it('maps positive values to the upward trend and color', () => {
    expect(getTrend(0.01)).toEqual({ trend: 'up', trendColor: 'text-emerald-400' });
  });

  it('maps negative values to the downward trend and color', () => {
    expect(getTrend(-0.01)).toEqual({ trend: 'down', trendColor: 'text-red-400' });
  });

  it('maps zero to a flat trend', () => {
    expect(getTrend(0)).toEqual({ trend: 'flat', trendColor: 'text-muted-foreground' });
  });

  it.each([null, undefined])('returns no trend for a missing value (%s)', (value) => {
    expect(getTrend(value)).toEqual({ trend: null, trendColor: 'text-muted-foreground' });
  });
});
