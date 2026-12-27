import { ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '@/shared/errors/ApiError';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useGetCedearDetails } from '@/modules/cedears/hooks/useGetCedearDetails';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { CedearBrokersDistributionChart } from '@/modules/cedears/components/CedearBrokersDistributionChart';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

const formatAmount = (value: string, locale: string) =>
  Number(value).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatChange = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
const changeColor = (value: number) => {
  if (value > 0) return 'text-emerald-400';
  if (value < 0) return 'text-red-400';
  return 'text-muted-foreground';
};

const isNotFoundError = (error: Error | null) =>
  (error instanceof ApiError && error.problem?.status === 404) ||
  (axios.isAxiosError(error) && error.response?.status === 404);

export const CedearDetailsPage = () => {
  const { ticker = '' } = useParams<{ ticker: string }>();
  const normalizedTicker = ticker.toUpperCase();
  const { data: details, isLoading, error } = useGetCedearDetails(normalizedTicker);
  const cedearName = details?.cedearInfo.name;

  useDocumentTitle(normalizedTicker ? `CEDEARs | ${normalizedTicker}` : 'CEDEARs | Details');

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/cedears"
          className="text-muted-foreground hover:text-foreground mb-3 inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to CEDEARs
        </Link>
        <h1 className="text-center text-3xl font-semibold sm:text-4xl">
          {cedearName && cedearName.toUpperCase() !== normalizedTicker
            ? `${cedearName} (${normalizedTicker})`
            : normalizedTicker || 'CEDEAR'}
        </h1>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-lg" />
          ))}
        </div>
      )}
      {!isLoading && error && !isNotFoundError(error) && <ErrorCard {...getErrorProps(error)} />}
      {!isLoading && (!error || isNotFoundError(error)) && !details && (
        <p className="text-muted-foreground rounded-lg border py-12 text-center">
          No portfolio data found for {normalizedTicker || 'this CEDEAR'}.
        </p>
      )}
      {!isLoading && (!error || isNotFoundError(error)) && details && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Card className="bg-card border-border text-card-foreground">
              <CardHeader className="pb-2">
                <CardTitle className="text-muted-foreground text-sm font-medium">Quantity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">
                  <SensitiveValue>
                    {details.brokers.reduce((sum, broker) => sum + broker.quantity, 0).toLocaleString('en-US')}
                  </SensitiveValue>
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border text-card-foreground">
              <CardHeader className="pb-2">
                <CardTitle className="text-muted-foreground text-sm font-medium">ARS Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">
                  <SensitiveValue>AR$ {formatAmount(details.balance.ars, 'es-AR')}</SensitiveValue>
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border text-card-foreground">
              <CardHeader className="pb-2">
                <CardTitle className="text-muted-foreground text-sm font-medium">USD Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">
                  <SensitiveValue>U$D {formatAmount(details.balance.usd, 'en-US')}</SensitiveValue>
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border text-card-foreground">
              <CardHeader className="pb-2">
                <CardTitle className="text-muted-foreground text-sm font-medium">CEDEAR Ratio</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{details.cedearInfo.ratio}:1</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border text-card-foreground">
              <CardHeader className="pb-2">
                <CardTitle className="text-muted-foreground text-sm font-medium">Price</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <p className="font-semibold">AR$ {formatAmount(details.cedearInfo.price.ars, 'es-AR')}</p>
                <p className="text-muted-foreground">U$D {formatAmount(details.cedearInfo.price.usd, 'en-US')}</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border text-card-foreground">
              <CardHeader className="pb-2">
                <CardTitle className="text-muted-foreground text-sm font-medium">24h Change</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <p className={changeColor(details.cedearInfo.lastDayChange.ars)}>
                  ARS {formatChange(details.cedearInfo.lastDayChange.ars)}
                </p>
                <p className={changeColor(details.cedearInfo.lastDayChange.usd)}>
                  USD {formatChange(details.cedearInfo.lastDayChange.usd)}
                </p>
              </CardContent>
            </Card>
          </div>

          <CedearBrokersDistributionChart brokers={details.brokers} />

          <Card className="bg-card border-border text-card-foreground">
            <CardHeader>
              <CardTitle>Brokers</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground pl-6">Broker</TableHead>
                    <TableHead className="text-muted-foreground text-center">Quantity</TableHead>
                    <TableHead className="bg-blue-500/5 text-center">
                      <span className="font-semibold text-blue-400">ARS</span>{' '}
                      <span className="text-muted-foreground">Balance</span>
                    </TableHead>
                    <TableHead className="bg-emerald-500/5 text-center">
                      <span className="font-semibold text-emerald-400">USD</span>{' '}
                      <span className="text-muted-foreground">Balance</span>
                    </TableHead>
                    <TableHead className="text-muted-foreground pr-6 text-center">Allocation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {details.brokers.map((broker) => (
                    <TableRow key={broker.name} className="border-border hover:bg-accent/50">
                      <TableCell className="pl-6 font-medium">{broker.name}</TableCell>
                      <TableCell className="text-muted-foreground text-center">
                        <SensitiveValue>{broker.quantity.toLocaleString('en-US')}</SensitiveValue>
                      </TableCell>
                      <TableCell className="bg-blue-500/5 text-center font-semibold">
                        <SensitiveValue>AR$ {formatAmount(broker.balance.ars, 'es-AR')}</SensitiveValue>
                      </TableCell>
                      <TableCell className="bg-emerald-500/5 text-center font-semibold">
                        <SensitiveValue>U$D {formatAmount(broker.balance.usd, 'en-US')}</SensitiveValue>
                      </TableCell>
                      <TableCell className="text-muted-foreground pr-6 text-center">
                        {broker.percentage.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export { CedearDetailsPage as Component };
