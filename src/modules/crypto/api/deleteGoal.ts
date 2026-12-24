import { cryptoBalanceTrackerApi } from './client.ts';

export async function deleteGoal(goalId: string): Promise<void> {
  await cryptoBalanceTrackerApi.delete(`/v1/goals/${encodeURIComponent(goalId)}`);
}
