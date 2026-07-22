import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { DailyArsBalanceChart } from '@/modules/cedears/components/DailyArsBalanceChart';
import { DailyUsdBalanceChart } from '@/modules/cedears/components/DailyUsdBalanceChart';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';
import { BalanceCardsComponent } from '@/modules/cedears/components/BalanceCardsComponent';
import { TopGainerCardsComponent } from '@/modules/cedears/components/TopGainerCardsComponent';

const CEDEARS_DISTRIBUTION: DistributionEntry[] = [
  { name: 'AAPL', value: 18, color: '#60a5fa' },
  { name: 'MSFT', value: 15, color: '#a78bfa' },
  { name: 'AMZN', value: 12, color: '#f59e0b' },
  { name: 'GOOGL', value: 10, color: '#34d399' },
  { name: 'META', value: 9, color: '#fb923c' },
  { name: 'TSLA', value: 8, color: '#f472b6' },
  { name: 'NVDA', value: 7, color: '#38bdf8' },
  { name: 'MELI', value: 6, color: '#fbbf24' },
  { name: 'BABA', value: 5, color: '#e879f9' },
  { name: 'BRK.B', value: 4, color: '#2dd4bf' },
  { name: 'Others', value: 6, color: '#94a3b8' },
];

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

      {/* Charts */}
      <DailyArsBalanceChart />
      <DailyUsdBalanceChart />

      {/* Distribution row */}
      <div className="flex flex-col gap-6 xl:flex-row">
        <DistributionChart title="CEDEARs Distribution" data={CEDEARS_DISTRIBUTION} />
        <DistributionChart title="Brokers Distribution" data={BROKERS_DISTRIBUTION} />
      </div>
    </div>
  );
};
