import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';

type SortField = 'date' | 'totalPrice';
type SortDir = 'asc' | 'desc';

interface GoldTransaction {
  id: number;
  description: string;
  grams: number;
  karat: string;
  type: string;
  supplier: string;
  totalPrice: number;
  date: string;
}

const ALL_TRANSACTIONS: GoldTransaction[] = [
  {
    id: 1,
    description: 'Oro puro lingote 10g',
    grams: 10,
    karat: '24',
    type: 'BAR',
    supplier: 'Galicia',
    totalPrice: 85000,
    date: '2026-05-01',
  },
  {
    id: 2,
    description: 'Oro puro lingote 5g',
    grams: 5,
    karat: '24',
    type: 'BAR',
    supplier: 'Galicia',
    totalPrice: 42500,
    date: '2026-04-28',
  },
  {
    id: 3,
    description: 'Moneda oro 18k 10g',
    grams: 10,
    karat: '18',
    type: 'COIN',
    supplier: 'Supervielle',
    totalPrice: 68000,
    date: '2026-04-25',
  },
  {
    id: 4,
    description: 'Oro puro lingote 2g',
    grams: 2,
    karat: '24',
    type: 'BAR',
    supplier: 'Banco Nacion',
    totalPrice: 17000,
    date: '2026-04-20',
  },
  {
    id: 5,
    description: 'Moneda oro 18k 5g',
    grams: 5,
    karat: '18',
    type: 'COIN',
    supplier: 'Banco Nacion',
    totalPrice: 34000,
    date: '2026-04-18',
  },
  {
    id: 6,
    description: 'Oro puro lingote 3g',
    grams: 3,
    karat: '24',
    type: 'BAR',
    supplier: 'Macro',
    totalPrice: 25500,
    date: '2026-04-15',
  },
  {
    id: 7,
    description: 'Moneda oro 18k 2g',
    grams: 2,
    karat: '18',
    type: 'COIN',
    supplier: 'Supervielle',
    totalPrice: 13600,
    date: '2026-04-12',
  },
  {
    id: 8,
    description: 'Oro puro lingote 20g',
    grams: 20,
    karat: '24',
    type: 'BAR',
    supplier: 'Galicia',
    totalPrice: 170000,
    date: '2026-04-10',
  },
  {
    id: 9,
    description: 'Oro puro lingote 10g',
    grams: 10,
    karat: '24',
    type: 'BAR',
    supplier: 'Macro',
    totalPrice: 85200,
    date: '2026-04-07',
  },
  {
    id: 10,
    description: 'Moneda oro 18k 10g',
    grams: 10,
    karat: '18',
    type: 'COIN',
    supplier: 'Banco Nacion',
    totalPrice: 67800,
    date: '2026-04-04',
  },
  {
    id: 11,
    description: 'Oro puro lingote 5g',
    grams: 5,
    karat: '24',
    type: 'BAR',
    supplier: 'Supervielle',
    totalPrice: 42800,
    date: '2026-03-30',
  },
  {
    id: 12,
    description: 'Oro puro lingote 2g',
    grams: 2,
    karat: '24',
    type: 'BAR',
    supplier: 'Galicia',
    totalPrice: 17100,
    date: '2026-03-25',
  },
  {
    id: 13,
    description: 'Moneda oro 18k 5g',
    grams: 5,
    karat: '18',
    type: 'COIN',
    supplier: 'Supervielle',
    totalPrice: 34200,
    date: '2026-03-20',
  },
  {
    id: 14,
    description: 'Oro puro lingote 10g',
    grams: 10,
    karat: '24',
    type: 'BAR',
    supplier: 'Banco Nacion',
    totalPrice: 84800,
    date: '2026-03-15',
  },
  {
    id: 15,
    description: 'Moneda oro 18k 2g',
    grams: 2,
    karat: '18',
    type: 'COIN',
    supplier: 'Macro',
    totalPrice: 13800,
    date: '2026-03-10',
  },
  {
    id: 16,
    description: 'Oro puro lingote 20g',
    grams: 20,
    karat: '24',
    type: 'BAR',
    supplier: 'Supervielle',
    totalPrice: 171500,
    date: '2026-03-05',
  },
  {
    id: 17,
    description: 'Oro puro lingote 3g',
    grams: 3,
    karat: '24',
    type: 'BAR',
    supplier: 'Galicia',
    totalPrice: 25800,
    date: '2026-03-01',
  },
  {
    id: 18,
    description: 'Moneda oro 18k 10g',
    grams: 10,
    karat: '18',
    type: 'COIN',
    supplier: 'Galicia',
    totalPrice: 68200,
    date: '2026-02-20',
  },
  {
    id: 19,
    description: 'Oro puro lingote 5g',
    grams: 5,
    karat: '24',
    type: 'BAR',
    supplier: 'Macro',
    totalPrice: 42300,
    date: '2026-02-14',
  },
  {
    id: 20,
    description: 'Moneda oro 18k 5g',
    grams: 5,
    karat: '18',
    type: 'COIN',
    supplier: 'Banco Nacion',
    totalPrice: 33800,
    date: '2026-02-08',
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

  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [appliedFilters, setAppliedFilters] = useState({
    priceMin: '',
    priceMax: '',
    dateFrom: '',
    dateTo: '',
  });

  const EMPTY_FILTERS = {
    priceMin: '',
    priceMax: '',
    dateFrom: '',
    dateTo: '',
  };

  const handleApply = () => {
    setApplied({ field: sortField, dir: sortDir });
    setAppliedFilters({ priceMin, priceMax, dateFrom, dateTo });
    setVisible(PAGE_SIZE);
  };

  const handleClear = () => {
    setPriceMin('');
    setPriceMax('');
    setDateFrom('');
    setDateTo('');
    setSortField('date');
    setSortDir('desc');
    setApplied({ field: 'date', dir: 'desc' });
    setAppliedFilters(EMPTY_FILTERS);
    setVisible(PAGE_SIZE);
  };

  const rows = [...ALL_TRANSACTIONS]
    .filter((t) => {
      const f = appliedFilters;
      if (f.priceMin && t.totalPrice < parseFloat(f.priceMin)) return false;
      if (f.priceMax && t.totalPrice > parseFloat(f.priceMax)) return false;
      if (f.dateFrom && t.date < f.dateFrom) return false;
      return !(f.dateTo && t.date > f.dateTo);
    })
    .sort((a, b) => {
      const dir = applied.dir === 'asc' ? 1 : -1;
      switch (applied.field) {
        case 'date':
          return a.date.localeCompare(b.date) * dir;
        case 'totalPrice':
          return (a.totalPrice - b.totalPrice) * dir;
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
            <span className="text-muted-foreground text-xs">Total price ≥</span>
            <Input
              type="number"
              placeholder="0.00"
              value={priceMin}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPriceMin(e.target.value)}
              className="bg-background border-border w-36"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Total price ≤</span>
            <Input
              type="number"
              placeholder="0.00"
              value={priceMax}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPriceMax(e.target.value)}
              className="bg-background border-border w-36"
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
                <SelectItem value="totalPrice">Total Price</SelectItem>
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
              <TableHead className="text-muted-foreground">Description</TableHead>
              <TableHead className="text-muted-foreground">Type</TableHead>
              <TableHead className="text-muted-foreground">Karat</TableHead>
              <TableHead className="text-muted-foreground text-right">Grams</TableHead>
              <TableHead className="text-muted-foreground text-right">Total Price</TableHead>
              <TableHead className="text-muted-foreground pr-6">Supplier</TableHead>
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
                  <TableCell className="font-medium">{tx.description}</TableCell>
                  <TableCell className="text-muted-foreground">{tx.type}</TableCell>
                  <TableCell className="text-muted-foreground">{tx.karat}k</TableCell>
                  <TableCell className="text-right">{tx.grams}g</TableCell>
                  <TableCell className="text-right font-semibold">${fmt(tx.totalPrice)}</TableCell>
                  <TableCell className="text-muted-foreground pr-6">{tx.supplier}</TableCell>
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
