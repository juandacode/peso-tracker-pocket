
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Transaction } from '@/pages/Index';
import { TrendingUp, TrendingDown, Calendar, FileText } from 'lucide-react';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

export const TransactionList = ({ transactions, onEdit, onDelete }: TransactionListProps) => {
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    transactionId?: string;
    transactionDescription?: string;
  }>({ open: false });

  const handleDeleteClick = (transaction: Transaction) => {
    setDeleteDialog({
      open: true,
      transactionId: transaction.id,
      transactionDescription: transaction.description || `${transaction.type} - $${transaction.amountUSD} USD`
    });
  };

  const handleDeleteConfirm = () => {
    if (deleteDialog.transactionId) {
      onDelete(deleteDialog.transactionId);
    }
    setDeleteDialog({ open: false });
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
        <p>No hay transacciones registradas</p>
        <p className="text-sm">Comienza registrando tu primera operación</p>
      </div>
    );
  }

  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <>
      <ScrollArea className="h-[400px]">
        <div className="space-y-3">
          {sortedTransactions.map((transaction) => (
            <Card key={transaction.id} className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {transaction.type === 'compra' ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <Badge 
                    variant={transaction.type === 'compra' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {transaction.type.toUpperCase()}
                  </Badge>
                  {transaction.ticker && (
                    <Badge variant="outline" className="text-xs font-mono">
                      {transaction.ticker}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Calendar className="h-3 w-3" />
                    {new Date(transaction.date).toLocaleDateString('es-CO')}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(transaction)}
                      className="h-10 w-10 sm:h-7 sm:w-7 p-0"
                    >
                      <span className="text-xs">✏️</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteClick(transaction)}
                      className="h-10 w-10 sm:h-7 sm:w-7 p-0 hover:bg-red-50 hover:border-red-200"
                    >
                      <span className="text-xs">🗑️</span>
                    </Button>
                  </div>
                </div>
              </div>

              {transaction.description && (
                <p className="text-sm text-gray-700 mb-2">{transaction.description}</p>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">USD</p>
                  <p className="font-medium">${transaction.amountUSD.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Precio Dólar</p>
                  <p className="font-medium">${transaction.dollarPrice.toFixed(2)}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-500">Total Pesos</p>
                  <p className="font-medium text-lg">
                    ${transaction.totalPesos.toLocaleString('es-CO', { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })} COP
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </ScrollArea>

      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open })}
        onConfirm={handleDeleteConfirm}
        transactionDescription={deleteDialog.transactionDescription}
      />
    </>
  );
};
