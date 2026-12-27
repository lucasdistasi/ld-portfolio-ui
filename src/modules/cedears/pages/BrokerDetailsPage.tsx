import type { ReactNode } from 'react';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { useGetBrokerDetails } from '@/modules/cedears/hooks/useGetBrokerDetails';
import { BrokerCedearsDistributionChart } from '@/modules/cedears/components/BrokerCedearsDistributionChart';
import { BrokerHoldingsTable } from '@/modules/cedears/components/BrokerHoldingsTable';
import { brokerCedearColors } from '@/modules/cedears/constants/brokerDetailsColors';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import type { CedearsCurrency } from '@/modules/cedears/types/responses/topCedearResponse';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

const formatAmount = (value: string) =>
  Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const StatCard = ({ title, value }: { title: string; value: ReactNode }) => (
  <Card className="bg-card border-border text-card-foreground">
    <CardHeader className="pb-2">
      <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">{title}</CardTitle>
    </CardHeader>
    <CardContent>
      <p className="text-2xl font-semibold">{value}</p>
    </CardContent>
  </Card>
);

export const BrokerDetailsPage = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [chartCurrency, setChartCurrency] = useState<CedearsCurrency>('ARS');
  const { data: details, isLoading, error } = useGetBrokerDetails(id);

  useDocumentTitle(details?.broker.name ? `CEDEARs | ${details.broker.name}` : 'CEDEARs | Broker details');

  const cedears = details?.cedears ?? [];
  const colorByTicker = new Map(
    cedears.map((cedear, index) => [cedear.ticker, brokerCedearColors[index % brokerCedearColors.length]]),
  );

  return (
    <>
      <div className="mb-6">
        <Link
          to="/cedears/brokers"
          className="text-muted-foreground hover:text-foreground mb-3 inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Brokers
        </Link>
        <h1 className="text-center text-3xl font-semibold sm:text-4xl">{details?.broker.name ?? 'Broker details'}</h1>
      </div>

      {isLoading && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Skeleton className="h-32 rounded-lg" />
            <Skeleton className="h-32 rounded-lg" />
          </div>
          <Skeleton className="h-96 rounded-lg" />
        </div>
      )}
      {!isLoading && error && <ErrorCard {...getErrorProps(error)} />}
      {!isLoading && !error && !id && (
        <p className="text-muted-foreground py-12 text-center">A broker ID is required to view details.</p>
      )}
      {!isLoading && !error && id && details === undefined && (
        <ErrorCard title="No broker data" detail="The broker details could not be loaded." />
      )}
      {!isLoading && !error && id && details !== undefined && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <StatCard
              title="Total Value (ARS)"
              value={<SensitiveValue>AR${formatAmount(details?.balance.ars ?? '0.00')}</SensitiveValue>}
            />
            <StatCard
              title="Total Value (USD)"
              value={<SensitiveValue>U$D{formatAmount(details?.balance.usd ?? '0.00')}</SensitiveValue>}
            />
          </div>

          {details === null && (
            <p className="text-muted-foreground rounded-lg border py-12 text-center">
              No CEDEARs found for this broker.
            </p>
          )}
          {details !== null && cedears.length === 0 && (
            <p className="text-muted-foreground rounded-lg border py-12 text-center">No CEDEAR positions found.</p>
          )}
          {details !== null && cedears.length > 0 && (
            <>
              <div className="mb-6">
                <BrokerCedearsDistributionChart
                  cedears={cedears}
                  currency={chartCurrency}
                  onCurrencyChange={setChartCurrency}
                />
              </div>
              <BrokerHoldingsTable cedears={cedears} colorByTicker={colorByTicker} />
            </>
          )}
        </>
      )}
    </>
  );
};

export { BrokerDetailsPage as Component };
