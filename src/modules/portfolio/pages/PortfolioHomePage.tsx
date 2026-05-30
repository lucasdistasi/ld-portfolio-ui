import { PortfolioCard } from '@/modules/portfolio/components/PortfolioCard';
import { DatesBalanceChart } from '@/modules/portfolio/components/DatesBalanceChart.tsx';
import { FearGreedCard } from '@/modules/portfolio/components/FearGreedCard';
import { AllocationChart } from '@/modules/portfolio/components/AllocationChart';
import { TopAssetsChart } from '@/modules/portfolio/components/TopAssetsChart';
import { LatestTransactions } from '@/modules/portfolio/components/LatestTransactions.tsx';
import { useGetFearAndGreedIndexes } from '@/modules/portfolio/hooks/useGetFearAndGreedIndexes.ts';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';

const PORTFOLIO_CARDS = [
  {
    title: 'Total',
    currentBalance: 42350.75,
    percentageChange24h: 2.34,
    netChange24h: 968.12,
  },
  {
    title: 'Crypto',
    currentBalance: 18200.4,
    percentageChange24h: -1.12,
    netChange24h: -206.5,
  },
  {
    title: 'Stocks',
    currentBalance: 15800.0,
    percentageChange24h: 0.87,
    netChange24h: 136.46,
  },
  {
    title: 'Gold',
    currentBalance: 8350.35,
    percentageChange24h: 3.21,
    netChange24h: 259.2,
  },
];

const PortfolioHomePage = () => {
  const { data, isLoading } = useGetFearAndGreedIndexes();

  const cryptoData = data?.data.crypto ?? { value: 0, description: 'Unknown' };
  const stocksData = data?.data.stock ?? { value: 0, description: 'Unknown' };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {PORTFOLIO_CARDS.map((card) => (
          <PortfolioCard key={card.title} {...card} />
        ))}
      </div>

      <div className="mt-6">
        <DatesBalanceChart />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 2xl:grid-cols-3">
        <AllocationChart />
        <TopAssetsChart />
        <div className="flex flex-col gap-6 md:grid md:grid-cols-2 2xl:flex 2xl:flex-col">
          {isLoading ? (
            <>
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </>
          ) : (
            <>
              <FearGreedCard
                title="Crypto Fear & Greed Index"
                value={cryptoData.value}
              />
              <FearGreedCard
                title="Stocks Fear & Greed Index"
                value={stocksData.value}
              />
            </>
          )}
        </div>
      </div>

      <div className="mt-6">
        <LatestTransactions />
      </div>
    </>
  );
};

export default PortfolioHomePage;
