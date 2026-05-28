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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/shadcn/components/ui/select';
import type {
  Transaction,
  TransactionType,
  TransactionSortField as SortField,
  SortDir,
} from '@/modules/crypto/types/transaction';

// ── mock data ────────────────────────────────────────────────────────────────
const ALL_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    ticker: 'BTC',
    name: 'Bitcoin',
    type: 'BUY',
    netAmount: 3120.0,
    exchange: 'Binance',
    date: '2026-05-01',
  },
  {
    id: 2,
    ticker: 'ETH',
    name: 'Ethereum',
    type: 'BUY',
    netAmount: 780.5,
    exchange: 'Coinbase',
    date: '2026-04-28',
  },
  {
    id: 3,
    ticker: 'SOL',
    name: 'Solana',
    type: 'SELL',
    netAmount: 445.8,
    exchange: 'Kraken',
    date: '2026-04-25',
  },
  {
    id: 4,
    ticker: 'BNB',
    name: 'BNB',
    type: 'BUY',
    netAmount: 206.25,
    exchange: 'Binance',
    date: '2026-04-20',
  },
  {
    id: 5,
    ticker: 'DOGE',
    name: 'Dogecoin',
    type: 'BUY',
    netAmount: 48.0,
    exchange: 'Binance',
    date: '2026-04-18',
  },
  {
    id: 6,
    ticker: 'ADA',
    name: 'Cardano',
    type: 'SELL',
    netAmount: 90.0,
    exchange: 'Kraken',
    date: '2026-04-15',
  },
  {
    id: 7,
    ticker: 'XRP',
    name: 'XRP',
    type: 'BUY',
    netAmount: 260.0,
    exchange: 'Coinbase',
    date: '2026-04-12',
  },
  {
    id: 8,
    ticker: 'AVAX',
    name: 'Avalanche',
    type: 'SELL',
    netAmount: 191.0,
    exchange: 'Binance',
    date: '2026-04-10',
  },
  {
    id: 9,
    ticker: 'DOT',
    name: 'Polkadot',
    type: 'BUY',
    netAmount: 87.5,
    exchange: 'Kraken',
    date: '2026-04-07',
  },
  {
    id: 10,
    ticker: 'LINK',
    name: 'Chainlink',
    type: 'BUY',
    netAmount: 146.0,
    exchange: 'Coinbase',
    date: '2026-04-04',
  },
  {
    id: 11,
    ticker: 'LTC',
    name: 'Litecoin',
    type: 'SELL',
    netAmount: 512.4,
    exchange: 'Binance',
    date: '2026-03-30',
  },
  {
    id: 12,
    ticker: 'UNI',
    name: 'Uniswap',
    type: 'BUY',
    netAmount: 204.0,
    exchange: 'Coinbase',
    date: '2026-03-25',
  },
  {
    id: 13,
    ticker: 'ATOM',
    name: 'Cosmos',
    type: 'BUY',
    netAmount: 98.0,
    exchange: 'Kraken',
    date: '2026-03-20',
  },
  {
    id: 14,
    ticker: 'NEAR',
    name: 'Near',
    type: 'SELL',
    netAmount: 64.5,
    exchange: 'Binance',
    date: '2026-03-15',
  },
  {
    id: 15,
    ticker: 'APT',
    name: 'Aptos',
    type: 'BUY',
    netAmount: 91.0,
    exchange: 'Coinbase',
    date: '2026-03-10',
  },
  {
    id: 16,
    ticker: 'BTC',
    name: 'Bitcoin',
    type: 'SELL',
    netAmount: 6240.0,
    exchange: 'Kraken',
    date: '2026-03-05',
  },
  {
    id: 17,
    ticker: 'ETH',
    name: 'Ethereum',
    type: 'BUY',
    netAmount: 1560.0,
    exchange: 'Binance',
    date: '2026-03-01',
  },
  {
    id: 18,
    ticker: 'SOL',
    name: 'Solana',
    type: 'BUY',
    netAmount: 297.6,
    exchange: 'Coinbase',
    date: '2026-02-20',
  },
  {
    id: 19,
    ticker: 'DOGE',
    name: 'Dogecoin',
    type: 'SELL',
    netAmount: 32.0,
    exchange: 'Binance',
    date: '2026-02-14',
  },
  {
    id: 20,
    ticker: 'ADA',
    name: 'Cardano',
    type: 'BUY',
    netAmount: 135.0,
    exchange: 'Kraken',
    date: '2026-02-08',
  },
];

const PAGE_SIZE = 10;

// ── helpers ──────────────────────────────────────────────────────────────────
function fmt(value: number) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// ── component ────────────────────────────────────────────────────────────────
export const TransactionsPage = () => {
  const [visible, setVisible] = useState(PAGE_SIZE);

  // sort (applied on button click)
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [applied, setApplied] = useState<{ field: SortField; dir: SortDir }>({
    field: 'date',
    dir: 'desc',
  });

  // filters (applied on button click)
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType | 'ALL'>('ALL');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [exchange, setExchange] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // applied filter snapshot
  const [appliedFilters, setAppliedFilters] = useState({
    ticker: '',
    name: '',
    type: 'ALL' as TransactionType | 'ALL',
    amountMin: '',
    amountMax: '',
    exchange: '',
    dateFrom: '',
    dateTo: '',
  });

  const EMPTY_FILTERS = {
    ticker: '',
    name: '',
    type: 'ALL' as TransactionType | 'ALL',
    amountMin: '',
    amountMax: '',
    exchange: '',
    dateFrom: '',
    dateTo: '',
  };

  const handleApply = () => {
    setApplied({ field: sortField, dir: sortDir });
    setAppliedFilters({
      ticker,
      name,
      type,
      amountMin,
      amountMax,
      exchange,
      dateFrom,
      dateTo,
    });
    setVisible(PAGE_SIZE);
  };

  const handleClear = () => {
    setTicker('');
    setName('');
    setType('ALL');
    setAmountMin('');
    setAmountMax('');
    setExchange('');
    setDateFrom('');
    setDateTo('');
    setSortField('date');
    setSortDir('desc');
    setApplied({ field: 'date', dir: 'desc' });
    setAppliedFilters(EMPTY_FILTERS);
    setVisible(PAGE_SIZE);
  };

  // derive displayed rows
  const rows = [...ALL_TRANSACTIONS]
    .filter((t) => {
      const f = appliedFilters;
      if (f.ticker && !t.ticker.toLowerCase().includes(f.ticker.toLowerCase()))
        return false;
      if (f.name && !t.name.toLowerCase().includes(f.name.toLowerCase()))
        return false;
      if (f.type !== 'ALL' && t.type !== f.type) return false;
      if (f.amountMin && t.netAmount < parseFloat(f.amountMin)) return false;
      if (f.amountMax && t.netAmount > parseFloat(f.amountMax)) return false;
      if (
        f.exchange &&
        !t.exchange.toLowerCase().includes(f.exchange.toLowerCase())
      )
        return false;
      if (f.dateFrom && t.date < f.dateFrom) return false;

      return !(f.dateTo && t.date > f.dateTo);
    })
    .sort((a, b) => {
      const dir = applied.dir === 'asc' ? 1 : -1;
      switch (applied.field) {
        case 'ticker':
          return a.ticker.localeCompare(b.ticker) * dir;
        case 'name':
          return a.name.localeCompare(b.name) * dir;
        case 'type':
          return a.type.localeCompare(b.type) * dir;
        case 'exchange':
          return a.exchange.localeCompare(b.exchange) * dir;
        case 'date':
          return a.date.localeCompare(b.date) * dir;
        case 'netAmount':
          return (a.netAmount - b.netAmount) * dir;
        default:
          return 0;
      }
    });

  const shown = rows.slice(0, visible);
  const hasMore = visible < rows.length;

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          + Add Transaction
        </Button>
      </div>

      {/* Filters */}
      <div className="rounded-lg border border-border bg-card p-4 mb-4 space-y-4">
        {/* Row 1 – text filters */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Ticker</span>
            <Input
              placeholder="e.g. BTC"
              value={ticker}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTicker(e.target.value)
              }
              className="w-32 bg-background border-border"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Crypto name</span>
            <Input
              placeholder="e.g. Bitcoin"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setName(e.target.value)
              }
              className="w-40 bg-background border-border"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Type</span>
            <Select
              value={type}
              onValueChange={(v) => setType(v as TransactionType | 'ALL')}
            >
              <SelectTrigger className="w-28 bg-background border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All</SelectItem>
                <SelectItem value="BUY">Buy</SelectItem>
                <SelectItem value="SELL">Sell</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Exchange</span>
            <Input
              placeholder="e.g. Binance"
              value={exchange}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setExchange(e.target.value)
              }
              className="w-36 bg-background border-border"
            />
          </div>
        </div>

        {/* Row 2 – amount + date range */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Net amount ≥</span>
            <Input
              type="number"
              placeholder="0.00"
              value={amountMin}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setAmountMin(e.target.value)
              }
              className="w-32 bg-background border-border"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Net amount ≤</span>
            <Input
              type="number"
              placeholder="0.00"
              value={amountMax}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setAmountMax(e.target.value)
              }
              className="w-32 bg-background border-border"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Date from</span>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setDateFrom(e.target.value)
              }
              className="w-40 bg-background border-border"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Date to</span>
            <Input
              type="date"
              value={dateTo}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setDateTo(e.target.value)
              }
              className="w-40 bg-background border-border"
            />
          </div>
        </div>

        {/* Row 3 – sort + apply */}
        <div className="flex flex-wrap gap-3 items-end border-t border-border pt-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Sort by</span>
            <Select
              value={sortField}
              onValueChange={(v) => setSortField(v as SortField)}
            >
              <SelectTrigger className="w-40 bg-background border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="ticker">Ticker</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="type">Type</SelectItem>
                <SelectItem value="netAmount">Net Amount</SelectItem>
                <SelectItem value="exchange">Exchange</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Direction</span>
            <Select
              value={sortDir}
              onValueChange={(v) => setSortDir(v as SortDir)}
            >
              <SelectTrigger className="w-32 bg-background border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Ascending</SelectItem>
                <SelectItem value="desc">Descending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={handleApply}
          >
            Apply
          </Button>
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground hover:bg-accent"
            onClick={handleClear}
          >
            Clear filters
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground pl-6">Date</TableHead>
              <TableHead className="text-muted-foreground">Ticker</TableHead>
              <TableHead className="text-muted-foreground">Name</TableHead>
              <TableHead className="text-muted-foreground">Type</TableHead>
              <TableHead className="text-muted-foreground text-right">
                Net Amount
              </TableHead>
              <TableHead className="text-muted-foreground pr-6">
                Exchange
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground py-10"
                >
                  No transactions found.
                </TableCell>
              </TableRow>
            ) : (
              shown.map((tx) => (
                <TableRow
                  key={tx.id}
                  className="border-border hover:bg-accent/50"
                >
                  <TableCell className="text-muted-foreground pl-6">
                    {tx.date}
                  </TableCell>
                  <TableCell className="font-medium">{tx.ticker}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {tx.name}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        tx.type === 'BUY'
                          ? 'bg-emerald-400/10 text-emerald-400'
                          : 'bg-red-400/10 text-red-400'
                      }`}
                    >
                      {tx.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    ${fmt(tx.netAmount)}
                  </TableCell>
                  <TableCell className="text-muted-foreground pr-6">
                    {tx.exchange}
                  </TableCell>
                </TableRow>
              ))
            )}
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
