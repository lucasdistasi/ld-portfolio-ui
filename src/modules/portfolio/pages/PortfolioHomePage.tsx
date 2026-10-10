import { PortfolioCard } from '@/modules/portfolio/components/PortfolioCard';
import { DatesBalanceChart } from '@/modules/portfolio/components/DatesBalanceChart.tsx';
import { FearGreedCard } from '@/modules/portfolio/components/FearGreedCard';
import { AllocationChart } from '@/modules/portfolio/components/AllocationChart';
import { TopAssetsChart } from '@/modules/portfolio/components/TopAssetsChart';
import { LatestTransactions } from '@/modules/portfolio/components/LatestTransactions.tsx';
import { useGetFearAndGreedIndexes } from '@/modules/portfolio/hooks/useGetFearAndGreedIndexes.ts';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { useGetTotalBalancesSummary } from '@/modules/portfolio/hooks/useGetTotalBalancesSummary.ts';
import type { PortfolioCardProps } from '@/modules/portfolio/types/PortfolioCardProps.ts';
import type { TotalBalancesResponse } from '@/modules/portfolio/types/responses/totalBalancesSummaryResponse.ts';
import { StockTicker } from '@/modules/portfolio/components/StockTicker.tsx';
import { MOCK_STOCKS } from '@/modules/mocks/data/marketSnapshot.ts';

const toCardProps = (asset: TotalBalancesResponse['data']['all'] | undefined, title: string): PortfolioCardProps => ({
  title,
  balance: Number(asset?.balance ?? 0),
  percentChange24h: asset?.percentChange24h ?? 0,
  netChange24h: Number(asset?.netChange24h ?? 0),
});

const PortfolioHomePage = () => {
  const { data: fgData, isLoading: isLoadingFGData } = useGetFearAndGreedIndexes();
  const { data: totalBalancesData, isLoading: isLoadingTotalBalancesData } = useGetTotalBalancesSummary();

  const cryptoData = fgData?.crypto ?? {
    value: 0,
    description: 'Unknown',
  };
  const stocksData = fgData?.stock ?? { value: 0, description: 'Unknown' };

  return (
    <>
      <div className="mb-6">
        <StockTicker assets={MOCK_STOCKS} />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {isLoadingTotalBalancesData ? (
          <>
            {[0, 1, 2, 3].map((i) => (
              <div key={i}>
                <div className="bg-card border-border text-card-foreground rounded-lg p-4">
                  <div className="mb-3">
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <div className="mb-4">
                    <Skeleton className="h-8 w-40" />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <Skeleton className="mb-2 h-4 w-20" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                    <div>
                      <Skeleton className="mb-2 h-4 w-20" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </>
        ) : (
          <>
            <PortfolioCard key="Total" {...toCardProps(totalBalancesData?.all, 'Total')} />
            <PortfolioCard key="Crypto" {...toCardProps(totalBalancesData?.crypto, 'Crypto')} />
            <PortfolioCard key="Cedears" {...toCardProps(totalBalancesData?.cedears, 'Cedears')} />
            <PortfolioCard key="Gold" {...toCardProps(totalBalancesData?.gold, 'Gold')} />
          </>
        )}
      </div>

      <div className="mt-6">
        <DatesBalanceChart />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 2xl:grid-cols-3">
        <AllocationChart />
        <TopAssetsChart />
        <div className="flex flex-col gap-6 md:grid md:grid-cols-2 2xl:flex 2xl:flex-col">
          {isLoadingFGData ? (
            <>
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </>
          ) : (
            <>
              <FearGreedCard title="Crypto Fear & Greed Index" value={cryptoData.value} />
              <FearGreedCard title="Stocks Fear & Greed Index" value={stocksData.value} />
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
