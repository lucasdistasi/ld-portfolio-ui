import React, { useState } from 'react';
import { AddTransactionDialog } from '@/modules/crypto/components/AddTransactionDialog';
import { CryptoTransactionDetailDialog } from '@/modules/crypto/components/CryptoTransactionDetailDialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import type {
  Transaction,
  TransactionType,
  TransactionSortField as SortField,
  SortDir,
} from '@/modules/crypto/types/transaction';
import {
  filterAndSortTransactions,
  type TransactionFilters,
  type TransactionSort,
} from '@/modules/crypto/utils/filterAndSortTransactions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { Eye } from 'lucide-react';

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

const EMPTY_FILTERS: TransactionFilters = {
  ticker: '',
  name: '',
  type: 'ALL',
  amountMin: '',
  amountMax: '',
  exchange: '',
  dateFrom: '',
  dateTo: '',
};

function fmt(value: number) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const TransactionsPage = () => {
  useDocumentTitle('Cryptos | Transactions');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [applied, setApplied] = useState<TransactionSort>({
    field: 'date',
    dir: 'desc',
  });
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType | 'ALL'>('ALL');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [exchange, setExchange] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [appliedFilters, setAppliedFilters] = useState<TransactionFilters>(EMPTY_FILTERS);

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

  const rows = filterAndSortTransactions(ALL_TRANSACTIONS, appliedFilters, applied);

  const shown = rows.slice(0, visible);
  const hasMore = visible < rows.length;

  return (
    <>
      <AddTransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      <CryptoTransactionDetailDialog transaction={selectedTransaction} onClose={() => setSelectedTransaction(null)} />

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Transaction
        </Button>
      </div>

      <div className="border-border bg-card mb-4 space-y-4 rounded-lg border p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Ticker</span>
            <Input
              placeholder="e.g. BTC"
              value={ticker}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTicker(e.target.value)}
              className="bg-background border-border w-32"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Crypto name</span>
            <Input
              placeholder="e.g. Bitcoin"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              className="bg-background border-border w-40"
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

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Exchange</span>
            <Input
              placeholder="e.g. Binance"
              value={exchange}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setExchange(e.target.value)}
              className="bg-background border-border w-36"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Net amount ≥</span>
            <Input
              type="number"
              placeholder="0.00"
              value={amountMin}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAmountMin(e.target.value)}
              className="bg-background border-border w-32"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Net amount ≤</span>
            <Input
              type="number"
              placeholder="0.00"
              value={amountMax}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAmountMax(e.target.value)}
              className="bg-background border-border w-32"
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
                <SelectItem value="netAmount">Net Amount</SelectItem>
                <SelectItem value="exchange">Exchange</SelectItem>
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
              <TableHead className="text-muted-foreground text-right">Net Amount</TableHead>
              <TableHead className="text-muted-foreground pr-6">Exchange</TableHead>
              <TableHead className="text-muted-foreground pr-6 text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-muted-foreground py-10 text-center">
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
                  <TableCell className="text-right font-semibold">
                    <SensitiveValue>${fmt(tx.netAmount)}</SensitiveValue>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{tx.exchange}</TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label={`View ${tx.name} transaction details`}
                      className="hover:bg-accent gap-1 text-blue-400 hover:text-blue-300"
                      onClick={() => setSelectedTransaction(tx)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </TableCell>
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
