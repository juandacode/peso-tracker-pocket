import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BankAccount } from '@/types/banking';
import { Building2, Trash2, Edit } from 'lucide-react';
import { useState } from 'react';
import { DeleteConfirmDialog } from '@/components/transactions/DeleteConfirmDialog';

interface AccountListProps {
  accounts: BankAccount[];
  onEdit: (account: BankAccount) => void;
  onDelete: (id: string) => void;
}

export const AccountList = ({ accounts, onEdit, onDelete }: AccountListProps) => {
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id?: string; desc?: string }>({ open: false });

  if (accounts.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No hay cuentas registradas</p>
        <p className="text-sm">Agrega tu primera cuenta bancaria</p>
      </div>
    );
  }

  const totalCOP = accounts.filter(a => a.moneda === 'COP' && a.activa).reduce((s, a) => s + a.saldoActual, 0);
  const totalUSD = accounts.filter(a => a.moneda === 'USD' && a.activa).reduce((s, a) => s + a.saldoActual, 0);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Card className="p-3 text-center">
          <p className="text-xs text-muted-foreground">Total COP</p>
          <p className="text-lg font-bold text-emerald-600">${totalCOP.toLocaleString('es-CO')}</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-xs text-muted-foreground">Total USD</p>
          <p className="text-lg font-bold text-blue-600">US${totalUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
        </Card>
      </div>

      <div className="space-y-3">
        {accounts.map(account => (
          <Card key={account.id} className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">{account.nombreBanco}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">{account.tipoCuenta}</Badge>
                    <Badge variant={account.moneda === 'USD' ? 'default' : 'secondary'} className="text-xs">{account.moneda}</Badge>
                    {account.esPasivo && (
                      <Badge variant="destructive" className="text-xs">Por Entregar</Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-bold text-lg ${account.moneda === 'USD' ? 'text-blue-600' : 'text-emerald-600'}`}>
                  {account.moneda === 'USD' ? 'US$' : '$'}{account.saldoActual.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                </p>
                <div className="flex gap-1 justify-end mt-1">
                  <Button size="sm" variant="outline" onClick={() => onEdit(account)} className="h-10 w-10 sm:h-7 sm:w-7 p-0">
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setDeleteDialog({ open: true, id: account.id, desc: account.nombreBanco })} className="h-10 w-10 sm:h-7 sm:w-7 p-0 hover:bg-destructive/10">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={open => setDeleteDialog({ open })}
        onConfirm={() => { if (deleteDialog.id) onDelete(deleteDialog.id); setDeleteDialog({ open: false }); }}
        transactionDescription={deleteDialog.desc}
      />
    </>
  );
};
