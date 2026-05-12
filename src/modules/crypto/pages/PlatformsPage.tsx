import { Navbar } from '@/shared/components/Navbar.tsx';
import { Footer } from '@/shared/components/Footer.tsx';
import { Button } from '@/shadcn/components/ui/button';
import { Card, CardContent } from '@/shadcn/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shadcn/components/ui/table';
import { Pencil, BarChart2, Trash2 } from 'lucide-react';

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
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <main className="w-full max-w-[95%] mx-auto flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Platforms</h1>
          <Button className="bg-violet-600 hover:bg-violet-700 text-white">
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
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-violet-400 hover:text-violet-300 hover:bg-accent gap-1"
                        >
                          <BarChart2 className="h-3.5 w-3.5" />
                          View Insights
                        </Button>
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
      </main>
      <Footer />
    </div>
  );
};
