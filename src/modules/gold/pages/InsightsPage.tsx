import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { AllocationDonut } from '@/modules/gold/components/AllocationDonut.tsx';
import { BalanceHistoryChart } from '@/modules/gold/components/BalanceHistoryChart.tsx';
import { BalanceSummaryCard } from '@/modules/gold/components/BalanceSummaryCard.tsx';
import { TroyOuncePriceCard } from '@/modules/gold/components/TroyOuncePriceCard.tsx';

export const InsightsPage = () => {
  useDocumentTitle('Gold | Insights');
  return (
    <div className="space-y-6">
      <h1 className="text-center text-4xl font-bold tracking-tight">Gold Portfolio</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <BalanceSummaryCard />
        <TroyOuncePriceCard />
      </div>
      <BalanceHistoryChart />
      <AllocationDonut />
    </div>
  );
};

export { InsightsPage as Component };
