import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { BalanceHistoryChart } from '@/modules/cedears/components/BalanceHistoryChart';
import { BalanceCardsComponent } from '@/modules/cedears/components/BalanceCardsComponent';
import { TopGainerCardsComponent } from '@/modules/cedears/components/TopGainerCardsComponent';
import { CedearsDistributionChart } from '@/modules/cedears/components/CedearsDistributionChart';
import { BrokersDistributionChart } from '@/modules/cedears/components/BrokersDistributionChart';

export const InsightsPage = () => {
  useDocumentTitle('CEDEARs | Insights');

  return (
    <div className="space-y-6">
      <h1 className="text-center text-4xl font-bold tracking-tight">CEDEARS Portfolio</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <BalanceCardsComponent />
        <TopGainerCardsComponent />
      </div>
      <BalanceHistoryChart currency="ARS" />
      <BalanceHistoryChart currency="USD" />
      <div className="flex flex-col gap-6 xl:flex-row">
        <CedearsDistributionChart />
        <BrokersDistributionChart />
      </div>
    </div>
  );
};
