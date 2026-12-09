import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';
import { AddTransactionDialog } from '@/modules/crypto/components/AddTransactionDialog';
import { CryptoPositionActions } from '@/modules/crypto/components/CryptoPositionActions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Eye } from 'lucide-react';
import { cryptoPlatforms, mockCryptoHoldings } from '@/modules/mocks/data/crypto.ts';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

const TOTAL_USD = mockCryptoHoldings.reduce((sum, crypto) => sum + crypto.usdBalance, 0);
const BTC_PRICE = 62_400;
const TOTAL_BTC = TOTAL_USD / BTC_PRICE;

export const PlatformDetailsPage = () => {
  const { id = 'unknown' } = useParams<{ id: string }>();
  const [dialogOpen, setDialogOpen] = useState(false);

  const platformName = cryptoPlatforms.find((platform) => platform.id === id)?.name ?? 'Unknown platform';
  useDocumentTitle(`Cryptos | ${platformName}`);

  const distributionData: DistributionEntry[] = mockCryptoHoldings.map((crypto) => ({
    name: crypto.ticker || crypto.name,
    value: crypto.percentage,
    color: crypto.color,
  }));

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{platformName}</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Crypto Transaction
        </Button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total Value (USD)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              <SensitiveValue>
                $
                {TOTAL_USD.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </SensitiveValue>
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total Value (BTC)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              <SensitiveValue>₿ {TOTAL_BTC.toFixed(4)}</SensitiveValue>
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6">
        <DistributionChart title="Crypto Distribution" data={distributionData} />
      </div>

      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table className="min-w-[760px] table-fixed">
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground w-[24%] pl-6">Crypto</TableHead>
              <TableHead className="text-muted-foreground w-[14%] text-right">Quantity</TableHead>
              <TableHead className="text-muted-foreground w-[9%] text-right">%</TableHead>
              <TableHead className="text-muted-foreground w-[17%] text-right">Balance</TableHead>
              <TableHead className="text-muted-foreground w-[36%] pr-6 text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockCryptoHoldings
              .filter((row) => row.name !== 'Others')
              .map((row) => (
                <TableRow key={row.ticker || row.name} className="border-border hover:bg-accent/50">
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-2">
                      <img
                        src="/crypto-placeholder.svg"
                        alt=""
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                      <div>
                        <p className="leading-tight font-medium">{row.name}</p>
                        {row.ticker && <p className="text-muted-foreground text-xs">{row.ticker}</p>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {row.quantity > 0 ? (
                      <SensitiveValue>
                        {row.quantity.toLocaleString('en-US', {
                          maximumFractionDigits: 4,
                        })}
                      </SensitiveValue>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-right">{row.percentage.toFixed(1)}%</TableCell>
                  <TableCell className="text-right font-semibold">
                    <SensitiveValue>
                      $
                      {row.usdBalance.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </SensitiveValue>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <CryptoPositionActions
                        position={{ name: row.name, ticker: row.ticker, quantity: row.quantity }}
                        platformId={id}
                        platformName={platformName}
                      />
                      {row.coingeckoId && (
                        <Button
                          asChild
                          size="sm"
                          variant="ghost"
                          aria-label={`View ${row.name} details`}
                          className="hover:bg-accent cursor-pointer gap-1 text-blue-400 hover:text-blue-300"
                        >
                          <Link to={`/cryptos/${row.coingeckoId}`}>
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      <AddTransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
};
