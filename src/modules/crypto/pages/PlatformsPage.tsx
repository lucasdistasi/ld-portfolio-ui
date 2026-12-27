import { useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { BarChart2, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PlatformDialog } from '@/modules/crypto/components/PlatformDialog';
import { DeletePlatformDialog } from '@/modules/crypto/components/DeletePlatformDialog';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { usePostPlatform } from '@/modules/crypto/hooks/usePostPlatform';
import { usePutPlatform } from '@/modules/crypto/hooks/usePutPlatform';
import { useGetPlatformsBalanceInsights } from '@/modules/crypto/hooks/useGetPlatformsBalanceInsights';
import { useGetPlatforms } from '@/modules/crypto/hooks/useGetPlatforms';
import type { PlatformRequest } from '@/modules/crypto/types/requests/platformRequest';
import type { PlatformResponse } from '@/modules/crypto/types/responses/platformResponse';
import { useBackToState } from '@/shared/hooks/useBackToState';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';

type PlatformDialogState =
  | { mode: 'add' }
  | { mode: 'edit'; platform: PlatformResponse }
  | { mode: 'delete'; platform: PlatformResponse }
  | null;

const formatUsdBalance = (usdBalance: string | null) => {
  if (usdBalance === null) return '—';

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(usdBalance));
};

const formatAllocation = (allocationPercentage: number | null) =>
  allocationPercentage === null ? '—' : `${allocationPercentage.toFixed(2)}%`;

export const PlatformsPage = () => {
  useDocumentTitle('Cryptos | Platforms');
  const backToState = useBackToState('Platforms');

  const [platformDialog, setPlatformDialog] = useState<PlatformDialogState>(null);
  const { mutateAsync: addPlatform } = usePostPlatform();
  const { mutateAsync: updatePlatform } = usePutPlatform();
  const {
    data: balanceInsights,
    isLoading: isLoadingBalanceInsights,
    error: balanceInsightsError,
  } = useGetPlatformsBalanceInsights();
  const {
    data: platformCapabilities = [],
    isLoading: isLoadingCapabilities,
    isFetching: isFetchingCapabilities,
    error: capabilitiesError,
  } = useGetPlatforms();
  const platformCapabilitiesById = new Map(platformCapabilities.map((platform) => [platform.id, platform]));
  const platforms = (balanceInsights?.platforms ?? []).map((platform) => {
    const capabilities = platformCapabilitiesById.get(platform.id);

    return {
      ...platform,
      canEdit: capabilities?.canEdit ?? false,
      canDelete: capabilities?.canDelete ?? false,
    };
  });
  const isLoading = isLoadingBalanceInsights || isLoadingCapabilities;
  const error = balanceInsightsError ?? capabilitiesError;

  const handleSavePlatform = async (platform: PlatformRequest) => {
    if (platformDialog?.mode === 'edit') {
      await updatePlatform({ platformId: platformDialog.platform.id, platform });
      return;
    }

    if (platformDialog?.mode === 'add') {
      await addPlatform(platform);
    }
  };

  return (
    <>
      {platformDialog && platformDialog.mode !== 'delete' && (
        <PlatformDialog
          key={platformDialog.mode === 'edit' ? platformDialog.platform.id : 'add'}
          open
          onClose={() => setPlatformDialog(null)}
          onSave={handleSavePlatform}
          platform={platformDialog.mode === 'edit' ? platformDialog.platform : undefined}
        />
      )}
      {platformDialog?.mode === 'delete' && (
        <DeletePlatformDialog
          platform={platformDialog.platform}
          onClose={() => setPlatformDialog(null)}
          onDeleted={() => setPlatformDialog(null)}
        />
      )}

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Platforms</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setPlatformDialog({ mode: 'add' })}>
          Add Platform
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      )}
      {!isLoading && error && <ErrorCard {...getErrorProps(error)} />}
      {!isLoading && !error && platforms.length === 0 && (
        <p className="text-muted-foreground py-12 text-center">No platforms found</p>
      )}
      {!isLoading && !error && platforms.length > 0 && (
        <Card className="bg-card border-border text-card-foreground">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground pl-6">Name</TableHead>
                  <TableHead className="text-muted-foreground">Type</TableHead>
                  <TableHead className="text-muted-foreground text-right">Balance (USD)</TableHead>
                  <TableHead className="text-muted-foreground text-right">Allocation</TableHead>
                  <TableHead className="text-muted-foreground pr-6 text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {platforms.map((platform) => (
                  <TableRow key={platform.id} className="border-border hover:bg-accent/50">
                    <TableCell className="pl-6 font-medium">{platform.name}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">{platform.type.replace(/_/g, ' ')}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      <SensitiveValue>{formatUsdBalance(platform.balances.usd)}</SensitiveValue>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatAllocation(platform.allocationPercentage)}
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-muted-foreground hover:text-foreground hover:bg-accent gap-1 disabled:pointer-events-auto disabled:cursor-not-allowed"
                          disabled={isFetchingCapabilities || !platform.canEdit}
                          title={!platform.canEdit ? 'This platform has associated crypto holdings' : undefined}
                          onClick={() => {
                            const editablePlatform = platformCapabilitiesById.get(platform.id);
                            if (editablePlatform?.canEdit) {
                              setPlatformDialog({ mode: 'edit', platform: editablePlatform });
                            }
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Link to={`/cryptos/platforms/${platform.id}`} state={backToState}>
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
                          className="hover:bg-accent gap-1 text-red-400 hover:text-red-300 disabled:pointer-events-auto disabled:cursor-not-allowed"
                          disabled={isFetchingCapabilities || !platform.canDelete}
                          title={!platform.canDelete ? 'This platform has associated crypto holdings' : undefined}
                          onClick={() => {
                            const deletablePlatform = platformCapabilitiesById.get(platform.id);
                            if (deletablePlatform?.canDelete) {
                              setPlatformDialog({ mode: 'delete', platform: deletablePlatform });
                            }
                          }}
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
      )}
    </>
  );
};

export { PlatformsPage as Component };
