import { Button } from '@/shared/shadcn/components/ui/button';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/shadcn/components/ui/table';
import { BarChart2, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Platform {
  id: number;
  name: string;
}

const MOCK_PLATFORMS: Platform[] = [
  { id: 1, name: 'Binance' },
  { id: 2, name: 'Coinbase' },
  { id: 3, name: 'Kraken' },
  { id: 4, name: 'OKX' },
  { id: 5, name: 'Bybit' },
];

export const PlatformsPage = () => {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Platforms</h1>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          + Add Platform
        </Button>
      </div>

      <Card className="bg-card border-border text-card-foreground">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground pl-6">
                  Name
                </TableHead>
                <TableHead className="text-muted-foreground text-right pr-6" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_PLATFORMS.map((platform) => (
                <TableRow
                  key={platform.id}
                  className="border-border hover:bg-accent/50"
                >
                  <TableCell className="font-medium pl-6">
                    {platform.name}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-muted-foreground hover:text-foreground hover:bg-accent gap-1"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Link to={`/cryptos/platforms/${platform.id}`}>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-blue-400 cursor-pointer hover:text-blue-300 hover:bg-accent gap-1"
                        >
                          <BarChart2 className="h-3.5 w-3.5" />
                          View Insights
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-400 hover:text-red-300 hover:bg-accent gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
};
