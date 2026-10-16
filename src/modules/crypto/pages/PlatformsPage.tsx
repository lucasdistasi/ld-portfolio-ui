import { useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { BarChart2, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AddPlatformDialog, type NewPlatform } from '@/modules/crypto/components/AddPlatformDialog';

interface Platform extends NewPlatform {
  id: number;
}

const MOCK_PLATFORMS: Platform[] = [
  { id: 1, name: 'Binance', type: 'CEX' },
  { id: 2, name: 'Coinbase', type: 'CEX' },
  { id: 3, name: 'Kraken', type: 'CEX' },
  { id: 4, name: 'OKX', type: 'CEX' },
  { id: 5, name: 'Bybit', type: 'CEX' },
];

export const PlatformsPage = () => {
  const [platforms, setPlatforms] = useState(MOCK_PLATFORMS);
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const handleAddPlatform = (platform: NewPlatform) => {
    setPlatforms((current) => [
      ...current,
      { ...platform, id: current.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1 },
    ]);
  };

  return (
    <>
      <AddPlatformDialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} onAdd={handleAddPlatform} />

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Platforms</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setAddDialogOpen(true)}>
          Add Platform
        </Button>
      </div>

      <Card className="bg-card border-border text-card-foreground">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground pl-6">Name</TableHead>
                <TableHead className="text-muted-foreground">Type</TableHead>
                <TableHead className="text-muted-foreground pr-6 text-right" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {platforms.map((platform) => (
                <TableRow key={platform.id} className="border-border hover:bg-accent/50">
                  <TableCell className="pl-6 font-medium">{platform.name}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{platform.type}</TableCell>
                  <TableCell className="pr-6 text-right">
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
                          className="hover:bg-accent cursor-pointer gap-1 text-blue-400 hover:text-blue-300"
                        >
                          <BarChart2 className="h-3.5 w-3.5" />
                          View Insights
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="hover:bg-accent gap-1 text-red-400 hover:text-red-300"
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
