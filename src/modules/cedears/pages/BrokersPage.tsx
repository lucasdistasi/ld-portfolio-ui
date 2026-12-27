import { useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { BarChart2, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { BrokerDialog } from '../components/BrokerDialog';
import { DeleteBrokerDialog } from '../components/DeleteBrokerDialog';
import { useGetBrokers } from '../hooks/useGetBrokers';
import { usePostBroker } from '../hooks/usePostBroker';
import { usePutBroker } from '../hooks/usePutBroker';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import type { BrokerRequest } from '../types/requests/brokerRequest';
import type { BrokerResponse } from '../types/responses/brokerResponse';
import { useBackToState } from '@/shared/hooks/useBackToState';

type BrokerDialogState =
  { mode: 'add' } | { mode: 'edit'; broker: BrokerResponse } | { mode: 'delete'; broker: BrokerResponse } | null;

export const BrokersPage = () => {
  useDocumentTitle('CEDEARs | Brokers');
  const backToState = useBackToState('Brokers');

  const [brokerDialog, setBrokerDialog] = useState<BrokerDialogState>(null);
  const { data, isLoading, isFetching, error } = useGetBrokers();
  const { mutateAsync: addBroker } = usePostBroker();
  const { mutateAsync: updateBroker } = usePutBroker();
  const brokers = data ?? [];

  const handleSaveBroker = async (broker: BrokerRequest) => {
    if (brokerDialog?.mode === 'edit') {
      await updateBroker({ brokerId: brokerDialog.broker.id, broker });
      return;
    }

    if (brokerDialog?.mode === 'add') {
      await addBroker(broker);
    }
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Brokers</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setBrokerDialog({ mode: 'add' })}>
          Add Broker
        </Button>
      </div>

      {brokerDialog && (
        <>
          {brokerDialog.mode !== 'delete' && (
            <BrokerDialog
              key={brokerDialog.mode === 'edit' ? brokerDialog.broker.id : 'add'}
              open
              onClose={() => setBrokerDialog(null)}
              onSave={handleSaveBroker}
              broker={brokerDialog.mode === 'edit' ? brokerDialog.broker : undefined}
            />
          )}
          {brokerDialog.mode === 'delete' && (
            <DeleteBrokerDialog
              broker={brokerDialog.broker}
              onClose={() => setBrokerDialog(null)}
              onDeleted={() => setBrokerDialog(null)}
            />
          )}
        </>
      )}

      {isLoading && (
        <div role="status" aria-label="Loading brokers" className="space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      )}
      {!isLoading && error && <ErrorCard {...getErrorProps(error)} />}
      {!isLoading && !error && brokers.length === 0 && (
        <p className="text-muted-foreground py-12 text-center">No brokers found</p>
      )}
      {!isLoading && !error && brokers.length > 0 && (
        <Card className="bg-card border-border text-card-foreground">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground pl-6">Name</TableHead>
                  <TableHead className="text-muted-foreground pr-6 text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {brokers.map((broker) => (
                  <TableRow key={broker.id} className="border-border hover:bg-accent/50">
                    <TableCell className="pl-6 font-medium">{broker.name}</TableCell>
                    <TableCell className="pr-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-muted-foreground hover:text-foreground hover:bg-accent gap-1 disabled:pointer-events-auto disabled:cursor-not-allowed"
                          disabled={isFetching || !broker.canEdit}
                          title={!broker.canEdit ? 'This broker has associated CEDEARs' : undefined}
                          onClick={() => {
                            if (broker.canEdit) {
                              setBrokerDialog({ mode: 'edit', broker });
                            }
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Link to={`/cedears/brokers/${broker.id}`} state={backToState}>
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
                          disabled={isFetching || !broker.canDelete}
                          title={!broker.canDelete ? 'This broker has associated CEDEARs' : undefined}
                          onClick={() => {
                            if (broker.canDelete) {
                              setBrokerDialog({ mode: 'delete', broker });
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

export { BrokersPage as Component };
