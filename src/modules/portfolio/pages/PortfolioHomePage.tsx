import { PortfolioCard } from '@/modules/portfolio/components/PortfolioCard';
import { DatesBalanceChart } from '@/modules/portfolio/components/DatesBalanceChart.tsx';
import { CryptoFearAndGreedCard } from '@/modules/portfolio/components/CryptoFearAndGreedCard';
import { StockFearAndGreedCard } from '@/modules/portfolio/components/StockFearAndGreedCard';
import { AllocationChart } from '@/modules/portfolio/components/AllocationChart';
import { TopAssetsChart } from '@/modules/portfolio/components/TopAssetsChart';
import { LatestTransactions } from '@/modules/portfolio/components/LatestTransactions.tsx';
import { useGetFearAndGreedIndexes } from '@/modules/portfolio/hooks/useGetFearAndGreedIndexes.ts';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { useGetTotalBalancesSummary } from '@/modules/portfolio/hooks/useGetTotalBalancesSummary.ts';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import type { PortfolioCardProps } from '@/modules/portfolio/types/PortfolioCardProps.ts';
import type { TotalBalancesResponse } from '@/modules/portfolio/types/responses/totalBalancesSummaryResponse.ts';
import { StockTicker } from '@/modules/portfolio/components/StockTicker.tsx';
import { useGetAssetChanges } from '@/modules/portfolio/hooks/useGetAssetChanges.ts';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';

const toCardProps = (asset: TotalBalancesResponse['data']['all'] | undefined, title: string): PortfolioCardProps => ({
  title,
  balance: Number(asset?.balance ?? 0),
  percentChange24h: asset?.percentChange24h ?? 0,
  netChange24h: Number(asset?.netChange24h ?? 0),
});

const PortfolioHomePage = () => {
  useDocumentTitle('Portfolio');

  const { data: fgData, isLoading: isLoadingFGData, error: fearGreedError } = useGetFearAndGreedIndexes();
  const {
    data: totalBalancesData,
    isLoading: isLoadingTotalBalancesData,
    error: totalBalancesError,
  } = useGetTotalBalancesSummary();
  const { data: assetChangesResponse } = useGetAssetChanges();
  const cryptoData = [
    { source: 'CoinGecko', index: fgData?.crypto.coingecko },
    { source: 'CoinMarketCap', index: fgData?.crypto.coinmarketcap },
    { source: 'Alternative.me', index: fgData?.crypto.alternativeme },
  ].map(({ source, index }) => ({
    source,
    value: index?.value ?? null,
    description: index?.description ?? null,
  }));
  const stocksData = fgData?.stock;

  return (
    <>
      {assetChangesResponse?.data.length ? (
        <div className="mb-6">
          <StockTicker assets={assetChangesResponse.data} />
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {isLoadingTotalBalancesData && (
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
        )}
        {!isLoadingTotalBalancesData && totalBalancesError && (
          <div
            role="alert"
            className="bg-card border-border rounded-lg border p-4 text-sm text-red-400 sm:col-span-2 xl:col-span-4"
          >
            Unable to load portfolio balances.
          </div>
        )}
        {!isLoadingTotalBalancesData && !totalBalancesError && (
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
          {isLoadingFGData && (
            <>
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </>
          )}
          {!isLoadingFGData && fearGreedError && (
            <Card
              role="alert"
              className="bg-card border-border flex min-h-64 items-center justify-center text-sm text-red-400 md:col-span-2 2xl:col-span-1"
            >
              <CardContent>Unable to load fear and greed indexes.</CardContent>
            </Card>
          )}
          {!isLoadingFGData && !fearGreedError && (
            <>
              <CryptoFearAndGreedCard data={cryptoData} />
              <StockFearAndGreedCard data={stocksData} />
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

export { PortfolioHomePage as Component };
export default PortfolioHomePage;
