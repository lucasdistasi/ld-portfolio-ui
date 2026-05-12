import { useState } from 'react';
import { Navbar } from '@/shared/components/Navbar.tsx';
import { Footer } from '@/shared/components/Footer.tsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shadcn/components/ui/table';
import { Button } from '@/shadcn/components/ui/button';
import { Input } from '@/shadcn/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shadcn/components/ui/select';

interface Crypto {
  id: number;
  rank: number;
  name: string;
  ticker: string;
  price: number;
  change24h: number;
  marketCap: number;
  balance: number;
}

const ALL_CRYPTOS: Crypto[] = [
  {
    id: 1,
    rank: 1,
    name: 'Bitcoin',
    ticker: 'BTC',
    price: 62400.0,
    change24h: 2.34,
    marketCap: 1_220_000_000_000,
    balance: 15600.0,
  },
  {
    id: 2,
    rank: 2,
    name: 'Ethereum',
    ticker: 'ETH',
    price: 3120.0,
    change24h: -1.12,
    marketCap: 375_000_000_000,
    balance: 4680.0,
  },
  {
    id: 3,
    rank: 3,
    name: 'BNB',
    ticker: 'BNB',
    price: 412.5,
    change24h: 0.87,
    marketCap: 60_000_000_000,
    balance: 1237.5,
  },
  {
    id: 4,
    rank: 4,
    name: 'Solana',
    ticker: 'SOL',
    price: 148.3,
    change24h: 3.21,
    marketCap: 64_000_000_000,
    balance: 1779.6,
  },
  {
    id: 5,
    rank: 5,
    name: 'XRP',
    ticker: 'XRP',
    price: 0.52,
    change24h: -0.45,
    marketCap: 28_000_000_000,
    balance: 520.0,
  },
  {
    id: 6,
    rank: 6,
    name: 'Cardano',
    ticker: 'ADA',
    price: 0.45,
    change24h: 1.1,
    marketCap: 15_900_000_000,
    balance: 225.0,
  },
  {
    id: 7,
    rank: 7,
    name: 'Avalanche',
    ticker: 'AVAX',
    price: 38.2,
    change24h: -2.05,
    marketCap: 15_600_000_000,
    balance: 382.0,
  },
  {
    id: 8,
    rank: 8,
    name: 'Dogecoin',
    ticker: 'DOGE',
    price: 0.16,
    change24h: 4.88,
    marketCap: 23_000_000_000,
    balance: 160.0,
  },
  {
    id: 9,
    rank: 9,
    name: 'Polkadot',
    ticker: 'DOT',
    price: 8.75,
    change24h: 0.33,
    marketCap: 11_300_000_000,
    balance: 87.5,
  },
  {
    id: 10,
    rank: 10,
    name: 'Chainlink',
    ticker: 'LINK',
    price: 14.6,
    change24h: -0.78,
    marketCap: 8_600_000_000,
    balance: 146.0,
  },
  {
    id: 11,
    rank: 11,
    name: 'Litecoin',
    ticker: 'LTC',
    price: 85.4,
    change24h: 1.55,
    marketCap: 6_400_000_000,
    balance: 854.0,
  },
  {
    id: 12,
    rank: 12,
    name: 'Uniswap',
    ticker: 'UNI',
    price: 10.2,
    change24h: -1.33,
    marketCap: 6_100_000_000,
    balance: 102.0,
  },
  {
    id: 13,
    rank: 13,
    name: 'Cosmos',
    ticker: 'ATOM',
    price: 9.8,
    change24h: 2.1,
    marketCap: 3_800_000_000,
    balance: 98.0,
  },
  {
    id: 14,
    rank: 14,
    name: 'Near',
    ticker: 'NEAR',
    price: 6.45,
    change24h: 0.9,
    marketCap: 6_900_000_000,
    balance: 64.5,
  },
  {
    id: 15,
    rank: 15,
    name: 'Aptos',
    ticker: 'APT',
    price: 9.1,
    change24h: -0.6,
    marketCap: 3_700_000_000,
    balance: 91.0,
  },
];

type SortField =
  | 'rank'
  | 'name'
  | 'price'
  | 'change24h'
  | 'marketCap'
  | 'balance';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 10;

function formatMarketCap(value: number): string {
  if (value >= 1_000_000_000_000)
    return `$${(value / 1_000_000_000_000).toFixed(2)}T`;
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  return `$${(value / 1_000_000).toFixed(2)}M`;
}

const CryptosPage = () => {
  const [visible, setVisible] = useState(PAGE_SIZE);

  // filter/sort state
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [applied, setApplied] = useState<{
    search: string;
    sortField: SortField;
    sortDir: SortDir;
  }>({
    search: '',
    sortField: 'rank',
    sortDir: 'asc',
  });

  const handleApply = () => {
    setApplied({ search, sortField, sortDir });
    setVisible(PAGE_SIZE);
  };

  const filtered = ALL_CRYPTOS.filter((c) => {
    const q = applied.search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) || c.ticker.toLowerCase().includes(q)
    );
  }).sort((a, b) => {
    const dir = applied.sortDir === 'asc' ? 1 : -1;
    if (applied.sortField === 'name') return a.name.localeCompare(b.name) * dir;
    return (a[applied.sortField] - b[applied.sortField]) * dir;
  });

  const shownCryptos = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <main className="w-full max-w-[95%] mx-auto flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Cryptos</h1>
          <Button className="bg-violet-600 hover:bg-violet-700 text-white">
            + Add Transaction
          </Button>
        </div>

        {/* Filters — outside the table card */}
        <div className="flex flex-wrap items-end gap-3 mb-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Search</span>
            <Input
              placeholder="Name or ticker..."
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearch(e.target.value)
              }
              className="w-48 bg-card border-border"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Sort by</span>
            <Select
              value={sortField}
              onValueChange={(v) => setSortField(v as SortField)}
            >
              <SelectTrigger className="w-36 bg-card border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rank">Rank</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="price">Price</SelectItem>
                <SelectItem value="change24h">24h %</SelectItem>
                <SelectItem value="marketCap">Market Cap</SelectItem>
                <SelectItem value="balance">Balance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Order</span>
            <Select
              value={sortDir}
              onValueChange={(v) => setSortDir(v as SortDir)}
            >
              <SelectTrigger className="w-28 bg-card border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Ascending</SelectItem>
                <SelectItem value="desc">Descending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            className="bg-violet-600 hover:bg-violet-700 text-white"
            onClick={handleApply}
          >
            Apply
          </Button>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground pl-6">#</TableHead>
                <TableHead className="text-muted-foreground">Name</TableHead>
                <TableHead className="text-muted-foreground">Ticker</TableHead>
                <TableHead className="text-muted-foreground text-right">
                  Price
                </TableHead>
                <TableHead className="text-muted-foreground text-right">
                  24h %
                </TableHead>
                <TableHead className="text-muted-foreground text-right">
                  Market Cap
                </TableHead>
                <TableHead className="text-muted-foreground text-right pr-6">
                  Balance
                </TableHead>
                <TableHead className="text-muted-foreground text-right pr-6" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {shownCryptos.map((crypto) => {
                const isPositive = crypto.change24h >= 0;
                const changeColor = isPositive
                  ? 'text-emerald-400'
                  : 'text-red-400';
                const sign = isPositive ? '+' : '';

                return (
                  <TableRow
                    key={crypto.id}
                    className="border-border hover:bg-accent/50"
                  >
                    <TableCell className="text-muted-foreground pl-6">
                      {crypto.rank}
                    </TableCell>
                    <TableCell className="font-medium">{crypto.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {crypto.ticker}
                    </TableCell>
                    <TableCell className="text-right">
                      $
                      {crypto.price.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell
                      className={`text-right font-medium ${changeColor}`}
                    >
                      {sign}
                      {crypto.change24h.toFixed(2)}%
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatMarketCap(crypto.marketCap)}
                    </TableCell>
                    <TableCell className="text-right font-semibold pr-2">
                      $
                      {crypto.balance.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-violet-400 hover:text-violet-300 hover:bg-accent"
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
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
      </main>
      <Footer />
    </div>
  );
};

export default CryptosPage;
