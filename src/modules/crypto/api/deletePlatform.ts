import { cryptoBalanceTrackerApi } from './client.ts';

export async function deletePlatform(platformId: string): Promise<void> {
  await cryptoBalanceTrackerApi.delete(`/v1/platforms/${encodeURIComponent(platformId)}`);
}
