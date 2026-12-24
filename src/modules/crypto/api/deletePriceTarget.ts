import { cryptoBalanceTrackerApi } from './client.ts';

export async function deletePriceTarget(priceTargetId: string): Promise<void> {
  await cryptoBalanceTrackerApi.delete(`/v1/price-targets/${encodeURIComponent(priceTargetId)}`);
}
