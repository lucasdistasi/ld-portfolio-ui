import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { Checkbox } from '@/shared/shadcn/components/ui/checkbox';
import type {
  CedearTransaction,
  TransactionType,
  CedearSortField as SortField,
  SortDir,
} from '@/modules/cedears/types/transaction';

const ALL_TRANSACTIONS: CedearTransaction[] = [
  {
    id: 1,
    ticker: 'AAPL',
    name: 'Apple',
    type: 'BUY',
    quantity: 10,
    usdAmount: 1985.0,
    arsAmount: 185000.0,
    exchange: 'Bull Market',
    date: '2026-05-01',
    splitAdjusted: true,
  },
  {
    id: 2,
    ticker: 'MSFT',
    name: 'Microsoft',
    type: 'BUY',
    quantity: 5,
    usdAmount: 1351.5,
    arsAmount: 126000.0,
    exchange: 'PPI',
    date: '2026-04-28',
    splitAdjusted: false,
  },
  {
    id: 3,
    ticker: 'GOOGL',
    name: 'Alphabet',
    type: 'SELL',
    quantity: 8,
    usdAmount: 944.0,
    arsAmount: 88000.0,
    exchange: 'Bull Market',
    date: '2026-04-25',
    splitAdjusted: true,
  },
  {
    id: 4,
    ticker: 'AMZN',
    name: 'Amazon',
    type: 'BUY',
    quantity: 6,
    usdAmount: 824.4,
    arsAmount: 76800.0,
    exchange: 'Balanz',
    date: '2026-04-20',
    splitAdjusted: false,
  },
  {
    id: 5,
    ticker: 'META',
    name: 'Meta',
    type: 'BUY',
    quantity: 7,
    usdAmount: 1127.0,
    arsAmount: 105000.0,
    exchange: 'PPI',
    date: '2026-04-18',
    splitAdjusted: true,
  },
  {
    id: 6,
    ticker: 'NVDA',
    name: 'NVIDIA',
    type: 'SELL',
    quantity: 3,
    usdAmount: 637.5,
    arsAmount: 59400.0,
    exchange: 'Bull Market',
    date: '2026-04-15',
    splitAdjusted: false,
  },
  {
    id: 7,
    ticker: 'TSLA',
    name: 'Tesla',
    type: 'BUY',
    quantity: 4,
    usdAmount: 1008.4,
    arsAmount: 94000.0,
    exchange: 'Balanz',
    date: '2026-04-12',
    splitAdjusted: true,
  },
  {
    id: 8,
    ticker: 'SPY',
    name: 'SPDR S&P 500',
    type: 'SELL',
    quantity: 2,
    usdAmount: 601.0,
    arsAmount: 56000.0,
    exchange: 'PPI',
    date: '2026-04-10',
    splitAdjusted: false,
  },
  {
    id: 9,
    ticker: 'KO',
    name: 'Coca-Cola',
    type: 'BUY',
    quantity: 20,
    usdAmount: 1116.0,
    arsAmount: 104000.0,
    exchange: 'Bull Market',
    date: '2026-04-07',
    splitAdjusted: true,
  },
  {
    id: 10,
    ticker: 'DIS',
    name: 'Disney',
    type: 'BUY',
    quantity: 12,
    usdAmount: 811.2,
    arsAmount: 75600.0,
    exchange: 'Balanz',
    date: '2026-04-04',
    splitAdjusted: false,
  },
  {
    id: 11,
    ticker: 'BA',
    name: 'Boeing',
    type: 'SELL',
    quantity: 9,
    usdAmount: 840.6,
    arsAmount: 78300.0,
    exchange: 'PPI',
    date: '2026-03-30',
    splitAdjusted: true,
  },
  {
    id: 12,
    ticker: 'NFLX',
    name: 'Netflix',
    type: 'BUY',
    quantity: 1,
    usdAmount: 316.6,
    arsAmount: 29500.0,
    exchange: 'Bull Market',
    date: '2026-03-25',
    splitAdjusted: false,
  },
  {
    id: 13,
    ticker: 'PYPL',
    name: 'PayPal',
    type: 'BUY',
    quantity: 15,
    usdAmount: 1432.5,
    arsAmount: 133500.0,
    exchange: 'Balanz',
    date: '2026-03-20',
    splitAdjusted: true,
  },
  {
    id: 14,
    ticker: 'V',
    name: 'Visa',
    type: 'SELL',
    quantity: 11,
    usdAmount: 1911.8,
    arsAmount: 178200.0,
    exchange: 'PPI',
    date: '2026-03-15',
    splitAdjusted: false,
  },
  {
    id: 15,
    ticker: 'WMT',
    name: 'Walmart',
    type: 'BUY',
    quantity: 14,
    usdAmount: 1577.8,
    arsAmount: 147000.0,
    exchange: 'Bull Market',
    date: '2026-03-10',
    splitAdjusted: true,
  },
  {
    id: 16,
    ticker: 'AAPL',
    name: 'Apple',
    type: 'SELL',
    quantity: 20,
    usdAmount: 3970.0,
    arsAmount: 370000.0,
    exchange: 'Balanz',
    date: '2026-03-05',
    splitAdjusted: false,
  },
  {
    id: 17,
    ticker: 'MSFT',
    name: 'Microsoft',
    type: 'BUY',
    quantity: 10,
    usdAmount: 2703.0,
    arsAmount: 252000.0,
    exchange: 'Bull Market',
    date: '2026-03-01',
    splitAdjusted: true,
  },
  {
    id: 18,
    ticker: 'NVDA',
    name: 'NVIDIA',
    type: 'BUY',
    quantity: 9,
    usdAmount: 1912.5,
    arsAmount: 178200.0,
    exchange: 'PPI',
    date: '2026-02-20',
    splitAdjusted: false,
  },
  {
    id: 19,
    ticker: 'KO',
    name: 'Coca-Cola',
    type: 'SELL',
    quantity: 10,
    usdAmount: 558.0,
    arsAmount: 52000.0,
    exchange: 'Bull Market',
    date: '2026-02-14',
    splitAdjusted: true,
  },
  {
    id: 20,
    ticker: 'TSLA',
    name: 'Tesla',
    type: 'BUY',
    quantity: 8,
    usdAmount: 2016.8,
    arsAmount: 188000.0,
    exchange: 'Balanz',
    date: '2026-02-08',
    splitAdjusted: false,
  },
];

const PAGE_SIZE = 10;

function fmt(value: number) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const TransactionsPage = () => {
  const [visible, setVisible] = useState(PAGE_SIZE);

  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [applied, setApplied] = useState<{ field: SortField; dir: SortDir }>({
    field: 'date',
    dir: 'desc',
  });

  const [ticker, setTicker] = useState('');
  const [type, setType] = useState<TransactionType | 'ALL'>('ALL');
  const [broker, setBroker] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [qtyMin, setQtyMin] = useState('');
  const [qtyMax, setQtyMax] = useState('');
  const [splitAdjusted, setSplitAdjusted] = useState(false);

  const [appliedFilters, setAppliedFilters] = useState({
    ticker: '',
    type: 'ALL' as TransactionType | 'ALL',
    broker: '',
    dateFrom: '',
    dateTo: '',
    qtyMin: '',
    qtyMax: '',
    splitAdjusted: null as boolean | null,
  });

  const EMPTY_FILTERS = {
    ticker: '',
    type: 'ALL' as TransactionType | 'ALL',
    broker: '',
    dateFrom: '',
    dateTo: '',
    qtyMin: '',
    qtyMax: '',
    splitAdjusted: null as boolean | null,
  };

  const handleApply = () => {
    setApplied({ field: sortField, dir: sortDir });
    setAppliedFilters({ ticker, type, broker, dateFrom, dateTo, qtyMin, qtyMax, splitAdjusted });
    setVisible(PAGE_SIZE);
  };

  const handleClear = () => {
    setTicker('');
    setType('ALL');
    setBroker('');
    setDateFrom('');
    setDateTo('');
    setQtyMin('');
    setQtyMax('');
    setSplitAdjusted(false);
    setSortField('date');
    setSortDir('desc');
    setApplied({ field: 'date', dir: 'desc' });
    setAppliedFilters(EMPTY_FILTERS);
    setVisible(PAGE_SIZE);
  };

  const rows = [...ALL_TRANSACTIONS]
    .filter((t) => {
      const f = appliedFilters;
      if (f.ticker && !t.ticker.toLowerCase().includes(f.ticker.toLowerCase())) return false;
      if (f.type !== 'ALL' && t.type !== f.type) return false;
      if (f.broker && !t.exchange.toLowerCase().includes(f.broker.toLowerCase())) return false;
      if (f.qtyMin && t.quantity < parseInt(f.qtyMin)) return false;
      if (f.qtyMax && t.quantity > parseInt(f.qtyMax)) return false;
      if (f.splitAdjusted !== null && t.splitAdjusted !== f.splitAdjusted) return false;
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
        case 'quantity':
          return (a.quantity - b.quantity) * dir;
        case 'usdAmount':
          return (a.usdAmount - b.usdAmount) * dir;
        case 'arsAmount':
          return (a.arsAmount - b.arsAmount) * dir;
        default:
          return 0;
      }
    });

  const shown = rows.slice(0, visible);
  const hasMore = visible < rows.length;

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700">+ Add Transaction</Button>
      </div>

      <div className="border-border bg-card mb-4 space-y-4 rounded-lg border p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Ticker</span>
            <Input
              placeholder="e.g. AAPL"
              value={ticker}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTicker(e.target.value)}
              className="bg-background border-border w-32"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Broker</span>
            <Input
              placeholder="e.g. Bull Market"
              value={broker}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBroker(e.target.value)}
              className="bg-background border-border w-36"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Type</span>
            <Select value={type} onValueChange={(v) => setType(v as TransactionType | 'ALL')}>
              <SelectTrigger className="bg-background border-border w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All</SelectItem>
                <SelectItem value="BUY">Buy</SelectItem>
                <SelectItem value="SELL">Sell</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Qty ≥</span>
            <Input
              type="number"
              placeholder="0"
              value={qtyMin}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQtyMin(e.target.value)}
              className="bg-background border-border w-28"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Qty ≤</span>
            <Input
              type="number"
              placeholder="0"
              value={qtyMax}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQtyMax(e.target.value)}
              className="bg-background border-border w-28"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Date from</span>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDateFrom(e.target.value)}
              className="bg-background border-border w-40"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Date to</span>
            <Input
              type="date"
              value={dateTo}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDateTo(e.target.value)}
              className="bg-background border-border w-40"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">&nbsp;</span>
            <div className="flex items-center gap-2">
              <Checkbox
                id="split-adjusted"
                checked={splitAdjusted}
                onCheckedChange={(checked) => setSplitAdjusted(checked === true)}
              />
              <label htmlFor="split-adjusted" className="text-muted-foreground cursor-pointer text-xs leading-none">
                Split adjusted
              </label>
            </div>
          </div>
        </div>

        <div className="border-border flex flex-wrap items-end gap-3 border-t pt-4">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Sort by</span>
            <Select value={sortField} onValueChange={(v) => setSortField(v as SortField)}>
              <SelectTrigger className="bg-background border-border w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="ticker">Ticker</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="type">Type</SelectItem>
                <SelectItem value="quantity">Quantity</SelectItem>
                <SelectItem value="usdAmount">USD Amount</SelectItem>
                <SelectItem value="arsAmount">ARS Amount</SelectItem>
                <SelectItem value="exchange">Broker</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Direction</span>
            <Select value={sortDir} onValueChange={(v) => setSortDir(v as SortDir)}>
              <SelectTrigger className="bg-background border-border w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Ascending</SelectItem>
                <SelectItem value="desc">Descending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={handleApply}>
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

      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground pl-6">Date</TableHead>
              <TableHead className="text-muted-foreground">Ticker</TableHead>
              <TableHead className="text-muted-foreground">Name</TableHead>
              <TableHead className="text-muted-foreground">Type</TableHead>
              <TableHead className="text-muted-foreground text-right">Qty</TableHead>
              <TableHead className="text-muted-foreground text-right">USD Amount</TableHead>
              <TableHead className="text-muted-foreground text-right">ARS Amount</TableHead>
              <TableHead className="text-muted-foreground pr-6">Broker</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-muted-foreground py-10 text-center">
                  No transactions found.
                </TableCell>
              </TableRow>
            ) : (
              shown.map((tx) => (
                <TableRow key={tx.id} className="border-border hover:bg-accent/50">
                  <TableCell className="text-muted-foreground pl-6">{tx.date}</TableCell>
                  <TableCell className="font-medium">{tx.ticker}</TableCell>
                  <TableCell className="text-muted-foreground">{tx.name}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        tx.type === 'BUY' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-red-400/10 text-red-400'
                      }`}
                    >
                      {tx.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-semibold">{tx.quantity}</TableCell>
                  <TableCell className="text-right font-semibold">${fmt(tx.usdAmount)}</TableCell>
                  <TableCell className="text-right font-semibold">
                    ${tx.arsAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell className="text-muted-foreground pr-6">{tx.exchange}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {hasMore && (
          <div className="border-border flex justify-center border-t py-4">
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
