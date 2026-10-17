import { useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { BarChart2, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AddPlatformDialog, type NewPlatform } from '@/modules/crypto/components/AddPlatformDialog';
import { usePostPlatform } from '@/modules/crypto/hooks/usePostPlatform';
import type { PlatformResponse } from '@/modules/crypto/types/responses/platformResponse';

interface Platform {
  id: string;
  name: string;
  type: string;
}

const MOCK_PLATFORMS: Platform[] = [
  { id: '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60', name: 'Binance', type: 'CEX' },
  { id: '8a2c6f10-7d3e-4b91-a5c8-2f6e9d1b4a73', name: 'Coinbase', type: 'CEX' },
  { id: 'c5e9a2d4-1b7f-4a63-8d0c-6f3b2e9a1d85', name: 'Kraken', type: 'CEX' },
  { id: '1d7b3f9a-6c2e-48d5-b1a4-9e8f0c3d7a62', name: 'OKX', type: 'CEX' },
  { id: 'a4f8c2e6-9d1b-47a3-8c5f-2e6d0b9a1f74', name: 'Bybit', type: 'CEX' },
];

export const PlatformsPage = () => {
  const [platforms, setPlatforms] = useState<Platform[]>(MOCK_PLATFORMS);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const { mutateAsync } = usePostPlatform();

  const handleAddPlatform = async (platform: NewPlatform) => {
    const createdPlatform: PlatformResponse = await mutateAsync(platform);
    setPlatforms((current) => [...current, createdPlatform]);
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
                  <TableCell className="text-muted-foreground text-xs">{platform.type.replace(/_/g, ' ')}</TableCell>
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
