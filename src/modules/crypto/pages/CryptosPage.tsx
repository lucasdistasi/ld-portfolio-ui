import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AddTransactionDialog } from '@/modules/crypto/components/AddTransactionDialog';
import { AddStablecoinDialog } from '@/modules/crypto/components/AddStablecoinDialog';
import { STABLECOIN_OPTIONS } from '@/modules/crypto/components/addTransactionDialog.options';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import type { CryptoResponse } from '@/modules/crypto/types/CryptoResponse.ts';
import { Eye } from 'lucide-react';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

const ALL_CRYPTOS: CryptoResponse[] = [
  {
    id: 'bitcoin',
    rank: 1,
    name: 'Bitcoin',
    ticker: 'BTC',
    price: 62400.0,
    change24h: 2.34,
    change7d: 3.18,
    change30d: 10.42,
    averageBuyPrice: 58200,
    averageSellPrice: 61150,
    realizedPnl: 1850,
    realizedPnlPercentage: 12.45,
    balance: 15600.0,
  },
  {
    id: 'ethereum',
    rank: 2,
    name: 'Ethereum',
    ticker: 'ETH',
    price: 3120.0,
    change24h: -1.12,
    change7d: -0.86,
    change30d: 5.73,
    averageBuyPrice: 2950,
    averageSellPrice: 3180,
    realizedPnl: 240.75,
    realizedPnlPercentage: 8.16,
    balance: 4680.0,
  },
  {
    id: 'binancecoin',
    rank: 3,
    name: 'BNB',
    ticker: 'BNB',
    price: 412.5,
    change24h: 0.87,
    change7d: 2.44,
    change30d: 8.16,
    averageBuyPrice: 390,
    averageSellPrice: 425,
    realizedPnl: 85,
    realizedPnlPercentage: 6.8,
    balance: 1237.5,
  },
  {
    id: 'solana',
    rank: 4,
    name: 'Solana',
    ticker: 'SOL',
    price: 148.3,
    change24h: 3.21,
    change7d: 6.72,
    change30d: 19.35,
    averageBuyPrice: 156,
    averageSellPrice: 142,
    realizedPnl: -36,
    realizedPnlPercentage: -4.32,
    balance: 1779.6,
  },
  {
    id: 'ripple',
    rank: 5,
    name: 'XRP',
    ticker: 'XRP',
    price: 0.52,
    change24h: -0.45,
    change7d: -2.14,
    change30d: 3.68,
    averageBuyPrice: 0.48,
    averageSellPrice: 0.54,
    realizedPnl: 28,
    realizedPnlPercentage: 9.42,
    balance: 520.0,
  },
  {
    id: 'cardano',
    rank: 6,
    name: 'Cardano',
    ticker: 'ADA',
    price: 0.45,
    change24h: 1.1,
    change7d: 1.56,
    change30d: 7.24,
    averageBuyPrice: 0.42,
    averageSellPrice: 0.47,
    realizedPnl: 8.8,
    realizedPnlPercentage: 6.32,
    balance: 225.0,
  },
  {
    id: 'avalanche-2',
    rank: 7,
    name: 'Avalanche',
    ticker: 'AVAX',
    price: 38.2,
    change24h: -2.05,
    change7d: -3.21,
    change30d: 12.84,
    averageBuyPrice: 41.5,
    averageSellPrice: 37.8,
    realizedPnl: -24.5,
    realizedPnlPercentage: -3.91,
    balance: 382.0,
  },
  {
    id: 'dogecoin',
    rank: 8,
    name: 'Dogecoin',
    ticker: 'DOGE',
    price: 0.16,
    change24h: 4.88,
    change7d: 8.37,
    change30d: 21.09,
    averageBuyPrice: 0.14,
    averageSellPrice: 0.18,
    realizedPnl: 32,
    realizedPnlPercentage: 14.6,
    balance: 160.0,
  },
  {
    id: 'polkadot',
    rank: 9,
    name: 'Polkadot',
    ticker: 'DOT',
    price: 8.75,
    change24h: 0.33,
    change7d: 0.72,
    change30d: -1.85,
    averageBuyPrice: 9.15,
    averageSellPrice: 8.92,
    realizedPnl: -5.4,
    realizedPnlPercentage: -1.86,
    balance: 87.5,
  },
  {
    id: 'chainlink',
    rank: 10,
    name: 'Chainlink',
    ticker: 'LINK',
    price: 14.6,
    change24h: -0.78,
    change7d: 4.91,
    change30d: 15.62,
    averageBuyPrice: 13.75,
    averageSellPrice: 15.4,
    realizedPnl: 12.8,
    realizedPnlPercentage: 11.25,
    balance: 146.0,
  },
  {
    id: 'litecoin',
    rank: 11,
    name: 'Litecoin',
    ticker: 'LTC',
    price: 85.4,
    change24h: 1.55,
    change7d: -1.43,
    change30d: 4.28,
    averageBuyPrice: 79.8,
    averageSellPrice: 88.2,
    realizedPnl: 61.2,
    realizedPnlPercentage: 7.85,
    balance: 854.0,
  },
  {
    id: 'uniswap',
    rank: 12,
    name: 'Uniswap',
    ticker: 'UNI',
    price: 10.2,
    change24h: -1.33,
    change7d: 2.67,
    change30d: 9.14,
    averageBuyPrice: 11.1,
    averageSellPrice: 9.6,
    realizedPnl: -14.2,
    realizedPnlPercentage: -5.6,
    balance: 102.0,
  },
  {
    id: 'cosmos',
    rank: 13,
    name: 'Cosmos',
    ticker: 'ATOM',
    price: 9.8,
    change24h: 2.1,
    change7d: -0.58,
    change30d: 2.93,
    averageBuyPrice: 10.3,
    averageSellPrice: 9.2,
    realizedPnl: -18.8,
    realizedPnlPercentage: -6.4,
    balance: 98.0,
  },
  {
    id: 'near',
    rank: 14,
    name: 'Near',
    ticker: 'NEAR',
    price: 6.45,
    change24h: 0.9,
    change7d: 5.12,
    change30d: 13.47,
    averageBuyPrice: 5.9,
    averageSellPrice: 6.8,
    realizedPnl: 13.6,
    realizedPnlPercentage: 9.4,
    balance: 64.5,
  },
  {
    id: 'aptos',
    rank: 15,
    name: 'Aptos',
    ticker: 'APT',
    price: 9.1,
    change24h: -0.6,
    change7d: -2.76,
    change30d: 6.89,
    averageBuyPrice: 9.6,
    averageSellPrice: 8.4,
    realizedPnl: -10.2,
    realizedPnlPercentage: -4.7,
    balance: 91.0,
  },
];

type SortField = 'rank' | 'name' | 'price' | 'change24h' | 'change7d' | 'change30d' | 'balance';
type SortDir = 'asc' | 'desc';

const portfolioBalance = ALL_CRYPTOS.reduce((total, crypto) => total + crypto.balance, 0);
const TETHER_IMAGE_URL =
  STABLECOIN_OPTIONS.find(({ value }) => value === 'usdt')?.imageUrl ?? '/crypto-placeholder.svg';

const formatChange = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
const formatCurrency = (value: number) =>
  `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const CryptosPage = () => {
  useDocumentTitle('Cryptos');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [stablecoinDialogOpen, setStablecoinDialogOpen] = useState(false);

  // search filters live as you type
  const [search, setSearch] = useState('');

  // sort requires Apply
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [appliedSort, setAppliedSort] = useState<{
    sortField: SortField;
    sortDir: SortDir;
  }>({
    sortField: 'rank',
    sortDir: 'asc',
  });

  const handleApply = () => {
    setAppliedSort({ sortField, sortDir });
  };

  const filtered = [...ALL_CRYPTOS]
    .sort((a, b) => {
      const dir = appliedSort.sortDir === 'asc' ? 1 : -1;
      if (appliedSort.sortField === 'name') return a.name.localeCompare(b.name) * dir;
      return (a[appliedSort.sortField] - b[appliedSort.sortField]) * dir;
    })
    .filter((c) => {
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.ticker.toLowerCase().includes(q);
    });

  return (
    <>
      <AddTransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      {stablecoinDialogOpen && (
        <AddStablecoinDialog open={stablecoinDialogOpen} onClose={() => setStablecoinDialogOpen(false)} />
      )}

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Cryptos</h1>
        <div className="flex flex-wrap justify-end gap-2">
          <Button className="bg-[#26A17B] text-white hover:bg-[#218F6B]" onClick={() => setStablecoinDialogOpen(true)}>
            <img
              src={TETHER_IMAGE_URL}
              alt=""
              aria-hidden="true"
              className="size-5 rounded-full object-contain"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = '/crypto-placeholder.svg';
              }}
            />
            Add Stablecoin
          </Button>
          <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
            Add Crypto Transaction
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Search</span>
          <Input
            placeholder="Name or ticker..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="bg-card border-border w-48"
          />
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Sort by</span>
          <Select value={sortField} onValueChange={(v) => setSortField(v as SortField)}>
            <SelectTrigger className="bg-card border-border w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rank">Rank</SelectItem>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="price">Price</SelectItem>
              <SelectItem value="change24h">24h %</SelectItem>
              <SelectItem value="change7d">7d %</SelectItem>
              <SelectItem value="change30d">30d %</SelectItem>
              <SelectItem value="balance">Balance</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Order</span>
          <Select value={sortDir} onValueChange={(v) => setSortDir(v as SortDir)}>
            <SelectTrigger className="bg-card border-border w-28">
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
      </div>

      {/* Table */}
      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table className="min-w-[1400px] table-fixed">
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground w-12 pl-6 text-center">#</TableHead>
              <TableHead className="text-muted-foreground min-w-48 pl-4">Crypto</TableHead>
              <TableHead className="text-muted-foreground text-center">%</TableHead>
              <TableHead className="text-muted-foreground text-center">Balance</TableHead>
              <TableHead className="text-muted-foreground text-center">Holdings</TableHead>
              <TableHead className="border-border text-muted-foreground border-l text-center">Price</TableHead>
              <TableHead className="text-muted-foreground text-center">24h change</TableHead>
              <TableHead className="text-muted-foreground text-center">7d change</TableHead>
              <TableHead className="text-muted-foreground text-center">30d change</TableHead>
              <TableHead className="border-border text-muted-foreground border-l text-center">Avg Buy</TableHead>
              <TableHead className="text-muted-foreground text-center">Avg Sell</TableHead>
              <TableHead className="text-muted-foreground text-center">Realized PnL</TableHead>
              <TableHead className="text-muted-foreground text-center">Unrealized PnL</TableHead>
              <TableHead className="text-muted-foreground pr-6 text-center" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow className="border-border hover:bg-transparent">
                <TableCell colSpan={14} className="text-muted-foreground py-12 text-center">
                  No cryptos match your search
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((crypto, index) => {
                const quantity = crypto.balance / crypto.price;
                const unrealizedPnl = (crypto.price - crypto.averageBuyPrice) * quantity;
                const unrealizedPnlPercentage =
                  crypto.averageBuyPrice === 0
                    ? 0
                    : ((crypto.price - crypto.averageBuyPrice) / crypto.averageBuyPrice) * 100;
                const changeClass = (value: number) =>
                  value > 0 ? 'text-emerald-400' : value < 0 ? 'text-red-400' : 'text-muted-foreground';

                return (
                  <TableRow key={crypto.id} className="border-border hover:bg-accent/50">
                    <TableCell className="text-muted-foreground pl-6 text-center">{index + 1}</TableCell>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-3">
                        <img
                          src="/crypto-placeholder.svg"
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />
                        <div className="flex flex-col">
                          <span className="font-semibold">{crypto.ticker}</span>
                          <span className="text-muted-foreground text-xs">{crypto.name}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {portfolioBalance > 0 ? ((crypto.balance / portfolioBalance) * 100).toFixed(2) : '0.00'}%
                    </TableCell>
                    <TableCell className="text-center font-semibold tabular-nums">
                      <SensitiveValue>
                        $
                        {crypto.balance.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </SensitiveValue>
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      <SensitiveValue>{quantity.toLocaleString('en-US', { maximumFractionDigits: 8 })}</SensitiveValue>
                    </TableCell>
                    <TableCell className="border-border border-l text-center tabular-nums">
                      $
                      {crypto.price.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className={`text-center font-medium tabular-nums ${changeClass(crypto.change24h)}`}>
                      {formatChange(crypto.change24h)}
                    </TableCell>
                    <TableCell className={`text-center font-medium tabular-nums ${changeClass(crypto.change7d)}`}>
                      {formatChange(crypto.change7d)}
                    </TableCell>
                    <TableCell className={`text-center font-medium tabular-nums ${changeClass(crypto.change30d)}`}>
                      {formatChange(crypto.change30d)}
                    </TableCell>
                    <TableCell className="border-border border-l text-center tabular-nums">
                      {formatCurrency(crypto.averageBuyPrice)}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {formatCurrency(crypto.averageSellPrice)}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className={`font-medium tabular-nums ${changeClass(crypto.realizedPnl)}`}>
                          <SensitiveValue>{formatCurrency(crypto.realizedPnl)}</SensitiveValue>
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {formatChange(crypto.realizedPnlPercentage)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className={`font-medium tabular-nums ${changeClass(unrealizedPnl)}`}>
                          <SensitiveValue>{formatCurrency(unrealizedPnl)}</SensitiveValue>
                        </span>
                        <span className="text-muted-foreground text-xs">{formatChange(unrealizedPnlPercentage)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="pr-6 text-center">
                      <Link to={`/cryptos/${crypto.id}`}>
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={`View ${crypto.name} details`}
                          className="hover:bg-accent cursor-pointer gap-1 text-blue-400 hover:text-blue-300"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default CryptosPage;
