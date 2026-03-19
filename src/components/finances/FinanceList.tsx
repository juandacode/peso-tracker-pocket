import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FinanceRecord } from '@/types/finance';
import { TrendingUp, TrendingDown, Calendar, FileText, Zap } from 'lucide-react';
import { DeleteConfirmDialog } from '@/components/transactions/DeleteConfirmDialog';

interface FinanceListProps {
  records: FinanceRecord[];
  onEdit: (record: FinanceRecord) => void;
  onDelete: (id: string) => void;
}

export const FinanceList = ({ records, onEdit, onDelete }: FinanceListProps) => {
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    id?: string;
    desc?: string;
  }>({ open: false });

  const handleDeleteConfirm = () => {
    if (deleteDialog.id) onDelete(deleteDialog.id);
    setDeleteDialog({ open: false });
  };

  if (records.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No hay registros</p>
        <p className="text-sm">Comienza registrando tus ingresos y gastos</p>
      </div>
    );
  }

  return (
    <>
      <ScrollArea className="h-[400px]">
        <div className="space-y-3">
          {records.map((record) => (
            <Card key={record.id} className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {record.tipo === 'ingreso' ? (
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500" />
                  )}
                  <Badge variant={record.tipo === 'ingreso' ? 'default' : 'destructive'} className="text-xs">
                    {record.tipo.toUpperCase()}
                  </Badge>
                  <Badge variant="outline" className="text-xs">{record.categoria}</Badge>
                  {record.esIngresoPasivo && (
                    <span title="Ingreso pasivo"><Zap className="h-3 w-3 text-amber-500" /></span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {new Date(record.fecha).toLocaleDateString('es-CO')}
                  </span>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => onEdit(record)} className="h-7 w-7 p-0">
                      <span className="text-xs">✏️</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDeleteDialog({ open: true, id: record.id, desc: record.descripcion || record.categoria })}
                      className="h-7 w-7 p-0 hover:bg-destructive/10 hover:border-destructive/30"
                    >
                      <span className="text-xs">🗑️</span>
                    </Button>
                  </div>
                </div>
              </div>
              {record.descripcion && <p className="text-sm text-muted-foreground mb-2">{record.descripcion}</p>}
              <p className={`font-semibold text-lg ${record.tipo === 'ingreso' ? 'text-emerald-600' : 'text-red-500'}`}>
                {record.tipo === 'ingreso' ? '+' : '-'}${record.monto.toLocaleString('es-CO')} COP
              </p>
            </Card>
          ))}
        </div>
      </ScrollArea>
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open })}
        onConfirm={handleDeleteConfirm}
        transactionDescription={deleteDialog.desc}
      />
    </>
  );
};
