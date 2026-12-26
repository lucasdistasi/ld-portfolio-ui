import { cedearsBalanceTrackerApi } from './client.ts';

export async function deleteBroker(brokerId: string): Promise<void> {
  await cedearsBalanceTrackerApi.delete(`/v1/brokers/${encodeURIComponent(brokerId)}`);
}
