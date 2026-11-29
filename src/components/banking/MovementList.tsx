import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BankMovement, BankAccount } from '@/types/banking';
import { ArrowDownLeft, ArrowUpRight, Calendar, FileText, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DeleteConfirmDialog } from '@/components/transactions/DeleteConfirmDialog';

interface MovementListProps {
  movements: BankMovement[];
  accounts: BankAccount[];
  onDelete: (id: string) => void;
}

export const MovementList = ({ movements, accounts, onDelete }: MovementListProps) => {
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id?: string; desc?: string }>({ open: false });

  const getAccountInfo = (accountId: string) => accounts.find(a => a.id === accountId);

  if (movements.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No hay movimientos registrados</p>
      </div>
    );
  }

  return (
    <>
      <ScrollArea className="h-[400px]">
        <div className="space-y-3">
          {movements.map(mov => {
            const account = getAccountInfo(mov.accountId);
            const isIngreso = mov.tipo === 'ingreso';
            return (
              <Card key={mov.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {isIngreso ? <ArrowDownLeft className="h-4 w-4 text-emerald-500" /> : <ArrowUpRight className="h-4 w-4 text-red-500" />}
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={isIngreso ? 'default' : 'destructive'} className="text-xs">
                          {isIngreso ? 'INGRESO' : 'EGRESO'}
                        </Badge>
                        {account && <Badge variant="outline" className="text-xs">{account.nombreBanco}</Badge>}
                      </div>
                      {mov.descripcion && <p className="text-sm text-muted-foreground mt-1">{mov.descripcion}</p>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${isIngreso ? 'text-emerald-600' : 'text-red-500'}`}>
                      {isIngreso ? '+' : '-'}{account?.moneda === 'USD' ? 'US$' : '$'}{mov.monto.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(mov.fecha).toLocaleDateString('es-CO')}
                    </div>
                    {mov.saldoPosterior !== null && (
                      <p className="text-xs text-muted-foreground">Saldo: {account?.moneda === 'USD' ? 'US$' : '$'}{mov.saldoPosterior.toLocaleString('es-CO', { minimumFractionDigits: 2 })}</p>
                    )}
                    <Button size="sm" variant="outline" onClick={() => setDeleteDialog({ open: true, id: mov.id, desc: mov.descripcion || 'movimiento' })} className="h-10 w-10 sm:h-6 sm:w-6 p-0 mt-1 hover:bg-destructive/10">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </ScrollArea>

      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={open => setDeleteDialog({ open })}
        onConfirm={() => { if (deleteDialog.id) onDelete(deleteDialog.id); setDeleteDialog({ open: false }); }}
        transactionDescription={deleteDialog.desc}
      />
    </>
  );
};
