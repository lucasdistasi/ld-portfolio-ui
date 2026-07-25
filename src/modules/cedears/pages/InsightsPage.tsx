import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { BalanceHistoryChart } from '@/modules/cedears/components/BalanceHistoryChart';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';
import { BalanceCardsComponent } from '@/modules/cedears/components/BalanceCardsComponent';
import { TopGainerCardsComponent } from '@/modules/cedears/components/TopGainerCardsComponent';
import { CedearsDistributionChart } from '@/modules/cedears/components/CedearsDistributionChart';

const BROKERS_DISTRIBUTION: DistributionEntry[] = [
  { name: 'Balanz', value: 38, color: '#60a5fa' },
  { name: 'IOL', value: 27, color: '#34d399' },
  { name: 'Comafi', value: 15, color: '#f59e0b' },
  { name: 'SBS', value: 11, color: '#a78bfa' },
  { name: 'Bull Market', value: 9, color: '#fb923c' },
];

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
        <DistributionChart title="Brokers Distribution" data={BROKERS_DISTRIBUTION} />
      </div>
    </div>
  );
};
