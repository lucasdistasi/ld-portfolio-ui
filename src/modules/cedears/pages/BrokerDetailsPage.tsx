import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import type { CedearsCurrency } from '@/modules/cedears/types/responses/topCedearResponse';
import { useGetBrokerDetails } from '@/modules/cedears/hooks/useGetBrokerDetails';
import { BrokerCedearsDistributionChart } from '@/modules/cedears/components/BrokerCedearsDistributionChart';
import { brokerCedearColors } from '@/modules/cedears/constants/brokerDetailsColors';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';

const formatAmount = (value: string) =>
  Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const BrokerDetailsPage = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [currency, setCurrency] = useState<CedearsCurrency>('ARS');
  const { data: details, isLoading, error } = useGetBrokerDetails(id);

  useDocumentTitle(details?.broker.name ? `CEDEARs | ${details.broker.name}` : 'CEDEARs | Broker details');

  const balanceKey = currency === 'ARS' ? 'ars' : 'usd';
  const cedears = details?.cedears ?? [];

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

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Skeleton className="h-32 rounded-lg" />
            <Skeleton className="h-32 rounded-lg" />
          </div>
          <Skeleton className="h-96 rounded-lg" />
        </div>
      ) : error ? (
        <ErrorCard {...getErrorProps(error)} />
      ) : !id ? (
        <p className="text-muted-foreground py-12 text-center">A broker ID is required to view details.</p>
      ) : details === undefined ? (
        <ErrorCard title="No broker data" detail="The broker details could not be loaded." />
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Card className="bg-card border-border text-card-foreground">
              <CardHeader className="pb-2">
                <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
                  Total Value (ARS)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">AR${formatAmount(details?.balance.ars ?? '0.00')}</p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border text-card-foreground">
              <CardHeader className="pb-2">
                <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
                  Total Value (USD)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">U$D{formatAmount(details?.balance.usd ?? '0.00')}</p>
              </CardContent>
            </Card>
          </div>

          {details === null ? (
            <p className="text-muted-foreground rounded-lg border py-12 text-center">
              No CEDEARs found for this broker.
            </p>
          ) : cedears.length === 0 ? (
            <p className="text-muted-foreground rounded-lg border py-12 text-center">No CEDEAR positions found.</p>
          ) : (
            <>
              <div className="mb-6">
                <BrokerCedearsDistributionChart cedears={cedears} currency={currency} onCurrencyChange={setCurrency} />
              </div>

              <div className="border-border bg-card overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-muted-foreground pl-6">Ticker</TableHead>
                      <TableHead className="text-muted-foreground text-center">Quantity</TableHead>
                      <TableHead className="text-muted-foreground text-center">% ({currency})</TableHead>
                      <TableHead className="bg-emerald-500/10 text-center">
                        <span className="font-semibold text-emerald-400">USD</span>{' '}
                        <span className="text-muted-foreground">Balance</span>
                      </TableHead>
                      <TableHead className="bg-blue-500/10 pr-6 text-center">
                        <span className="font-semibold text-blue-400">ARS</span>{' '}
                        <span className="text-muted-foreground">Balance</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cedears.map((cedear, index) => (
                      <TableRow key={cedear.ticker} className="border-border hover:bg-accent/50">
                        <TableCell className="pl-6">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: brokerCedearColors[index % brokerCedearColors.length] }}
                            />
                            <span className="leading-tight font-medium">{cedear.ticker}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-mono text-sm">
                          {cedear.quantity.toLocaleString('en-US', { maximumFractionDigits: 4 })}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-center">
                          {cedear.percentageAllocation[balanceKey].toFixed(1)}%
                        </TableCell>
                        <TableCell className="bg-emerald-500/5 text-center font-semibold">
                          U$D{formatAmount(cedear.balance.usd)}
                        </TableCell>
                        <TableCell className="bg-blue-500/5 pr-6 text-center font-semibold">
                          AR${formatAmount(cedear.balance.ars)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
};
