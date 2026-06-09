import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Link } from 'react-router-dom';

interface CedearResponse {
  id: string;
  ticker: string;
  quantity: number;
  ratio: string;
  arsPrice: number;
  arsChange24h: number;
  arsBalance: number;
  usdPrice: number;
  usdChange24h: number;
  usdBalance: number;
}

const ALL_CEDEARS: CedearResponse[] = [
  {
    id: 'aapl',
    ticker: 'AAPL',
    quantity: 10,
    ratio: '10:1',
    arsPrice: 18500.0,
    arsChange24h: 2.34,
    arsBalance: 185000.0,
    usdPrice: 198.5,
    usdChange24h: 1.85,
    usdBalance: 1985.0,
  },
  {
    id: 'msft',
    ticker: 'MSFT',
    quantity: 5,
    ratio: '10:1',
    arsPrice: 25200.0,
    arsChange24h: -1.12,
    arsBalance: 126000.0,
    usdPrice: 270.3,
    usdChange24h: -0.95,
    usdBalance: 1351.5,
  },
  {
    id: 'googl',
    ticker: 'GOOGL',
    quantity: 8,
    ratio: '10:1',
    arsPrice: 11000.0,
    arsChange24h: 0.87,
    arsBalance: 88000.0,
    usdPrice: 118.0,
    usdChange24h: 0.72,
    usdBalance: 944.0,
  },
  {
    id: 'amzn',
    ticker: 'AMZN',
    quantity: 6,
    ratio: '10:1',
    arsPrice: 12800.0,
    arsChange24h: 3.21,
    arsBalance: 76800.0,
    usdPrice: 137.4,
    usdChange24h: 2.98,
    usdBalance: 824.4,
  },
  {
    id: 'meta',
    ticker: 'META',
    quantity: 7,
    ratio: '10:1',
    arsPrice: 15000.0,
    arsChange24h: -2.05,
    arsBalance: 105000.0,
    usdPrice: 161.0,
    usdChange24h: -1.88,
    usdBalance: 1127.0,
  },
  {
    id: 'nvda',
    ticker: 'NVDA',
    quantity: 3,
    ratio: '10:1',
    arsPrice: 19800.0,
    arsChange24h: 4.88,
    arsBalance: 59400.0,
    usdPrice: 212.5,
    usdChange24h: 4.12,
    usdBalance: 637.5,
  },
  {
    id: 'tsla',
    ticker: 'TSLA',
    quantity: 4,
    ratio: '10:1',
    arsPrice: 23500.0,
    arsChange24h: -0.78,
    arsBalance: 94000.0,
    usdPrice: 252.1,
    usdChange24h: -0.65,
    usdBalance: 1008.4,
  },
  {
    id: 'spy',
    ticker: 'SPY',
    quantity: 2,
    ratio: '10:1',
    arsPrice: 28000.0,
    arsChange24h: 1.55,
    arsBalance: 56000.0,
    usdPrice: 300.5,
    usdChange24h: 1.32,
    usdBalance: 601.0,
  },
  {
    id: 'ko',
    ticker: 'KO',
    quantity: 20,
    ratio: '10:1',
    arsPrice: 5200.0,
    arsChange24h: 0.33,
    arsBalance: 104000.0,
    usdPrice: 55.8,
    usdChange24h: 0.28,
    usdBalance: 1116.0,
  },
  {
    id: 'dis',
    ticker: 'DIS',
    quantity: 12,
    ratio: '10:1',
    arsPrice: 6300.0,
    arsChange24h: -1.33,
    arsBalance: 75600.0,
    usdPrice: 67.6,
    usdChange24h: -1.15,
    usdBalance: 811.2,
  },
  {
    id: 'ba',
    ticker: 'BA',
    quantity: 9,
    ratio: '10:1',
    arsPrice: 8700.0,
    arsChange24h: 2.1,
    arsBalance: 78300.0,
    usdPrice: 93.4,
    usdChange24h: 1.83,
    usdBalance: 840.6,
  },
  {
    id: 'nflx',
    ticker: 'NFLX',
    quantity: 1,
    ratio: '10:1',
    arsPrice: 29500.0,
    arsChange24h: 0.9,
    arsBalance: 29500.0,
    usdPrice: 316.6,
    usdChange24h: 0.76,
    usdBalance: 316.6,
  },
  {
    id: 'pypl',
    ticker: 'PYPL',
    quantity: 15,
    ratio: '10:1',
    arsPrice: 8900.0,
    arsChange24h: -0.6,
    arsBalance: 133500.0,
    usdPrice: 95.5,
    usdChange24h: -0.52,
    usdBalance: 1432.5,
  },
  {
    id: 'v',
    ticker: 'V',
    quantity: 11,
    ratio: '10:1',
    arsPrice: 16200.0,
    arsChange24h: 1.1,
    arsBalance: 178200.0,
    usdPrice: 173.8,
    usdChange24h: 0.94,
    usdBalance: 1911.8,
  },
  {
    id: 'wmt',
    ticker: 'WMT',
    quantity: 14,
    ratio: '10:1',
    arsPrice: 10500.0,
    arsChange24h: -0.45,
    arsBalance: 147000.0,
    usdPrice: 112.7,
    usdChange24h: -0.38,
    usdBalance: 1577.8,
  },
];

const PAGE_SIZE = 10;

const CedearsPage = () => {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [search, setSearch] = useState('');

  const filtered = ALL_CEDEARS.filter((c) => {
    const q = search.toLowerCase();
    return c.ticker.toLowerCase().includes(q);
  });

  const totalUsdBalance = filtered.reduce((sum, c) => sum + c.usdBalance, 0);
  const shown = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">CEDEARs</h1>
      </div>

      <div className="flex flex-wrap items-end gap-3 mb-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Search</span>
          <Input
            placeholder="Ticker..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSearch(e.target.value)
            }
            className="w-48 bg-card border-border"
          />
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground pl-6">
                Ticker
              </TableHead>
              <TableHead className="text-muted-foreground text-center">
                % Alloc
              </TableHead>
              <TableHead className="text-muted-foreground text-center">
                Qty
              </TableHead>
              <TableHead className="text-center bg-blue-500/10">
                <span className="text-blue-400 font-semibold">ARS</span>{' '}
                <span className="text-muted-foreground">Price</span>
              </TableHead>
              <TableHead className="text-center bg-emerald-500/10">
                <span className="text-emerald-400 font-semibold">USD</span>{' '}
                <span className="text-muted-foreground">Price</span>
              </TableHead>
              <TableHead className="text-center bg-blue-500/10">
                <span className="text-blue-400 font-semibold">ARS</span>{' '}
                <span className="text-muted-foreground">24h</span>
              </TableHead>
              <TableHead className="text-center bg-emerald-500/10">
                <span className="text-emerald-400 font-semibold">USD</span>{' '}
                <span className="text-muted-foreground">24h</span>
              </TableHead>
              <TableHead className="text-center bg-blue-500/10">
                <span className="text-blue-400 font-semibold">ARS</span>{' '}
                <span className="text-muted-foreground">Balance</span>
              </TableHead>
              <TableHead className="text-center bg-emerald-500/10">
                <span className="text-emerald-400 font-semibold">USD</span>{' '}
                <span className="text-muted-foreground">Balance</span>
              </TableHead>
              <TableHead className="text-muted-foreground text-center">
                Ratio
              </TableHead>
              <TableHead className="text-muted-foreground text-center pr-6" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((cedear) => (
              <TableRow
                key={cedear.id}
                className="border-border hover:bg-accent/50"
              >
                <TableCell className="font-medium pl-6">
                  {cedear.ticker}
                </TableCell>
                <TableCell className="text-center text-muted-foreground">
                  {((cedear.usdBalance / totalUsdBalance) * 100).toFixed(1)}%
                </TableCell>
                <TableCell className="text-center text-muted-foreground">
                  {cedear.quantity}
                </TableCell>
                <TableCell className="text-center bg-blue-500/5">
                  $
                  {cedear.arsPrice.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell className="text-center bg-emerald-500/5">
                  $
                  {cedear.usdPrice.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}
                </TableCell>
                {(() => {
                  const isPos = cedear.arsChange24h >= 0;
                  return (
                    <TableCell
                      className={`text-center font-medium ${isPos ? 'text-emerald-400' : 'text-red-400'} bg-blue-500/5`}
                    >
                      {isPos ? '+' : ''}
                      {cedear.arsChange24h.toFixed(2)}%
                    </TableCell>
                  );
                })()}
                {(() => {
                  const isPos = cedear.usdChange24h >= 0;
                  return (
                    <TableCell
                      className={`text-center font-medium ${isPos ? 'text-emerald-400' : 'text-red-400'} bg-emerald-500/5`}
                    >
                      {isPos ? '+' : ''}
                      {cedear.usdChange24h.toFixed(2)}%
                    </TableCell>
                  );
                })()}
                <TableCell className="text-center font-semibold bg-blue-500/5">
                  $
                  {cedear.arsBalance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell className="text-center font-semibold bg-emerald-500/5">
                  $
                  {cedear.usdBalance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell className="text-center text-muted-foreground">
                  {cedear.ratio}
                </TableCell>
                <TableCell className="text-center pr-6">
                  <Link to={`/cedears/${cedear.ticker}`}>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-blue-400 cursor-pointer hover:text-blue-300 hover:bg-accent"
                    >
                      View
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {hasMore && (
          <div className="flex justify-center py-4 border-t border-border">
            <Button
              variant="ghost"
              className="text-muted-foreground hover:text-foreground hover:bg-accent"
              onClick={() => setVisible((v) => v + PAGE_SIZE)}
            >
              Load more
            </Button>
          </div>
        )}
      </div>
    </>
  );
};

export default CedearsPage;
