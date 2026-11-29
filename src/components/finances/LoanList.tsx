import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Pencil, Trash2, HandCoins, Check, X } from 'lucide-react';
import { Loan, saldoPendiente } from '@/types/loan';

interface LoanListProps {
  loans: Loan[];
  onEdit: (loan: Loan) => void;
  onDelete: (id: string) => void;
  onPayment: (loan: Loan, abono: number) => void;
}

export const LoanList = ({ loans, onEdit, onDelete, onPayment }: LoanListProps) => {
  const [abonoFor, setAbonoFor] = useState<string | null>(null);
  const [abonoMonto, setAbonoMonto] = useState('');

  const formatCOP = (v: number) => `$${v.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;

  const confirmAbono = (loan: Loan) => {
    const valor = parseFloat(abonoMonto);
    if (!valor || valor <= 0) return;
    onPayment(loan, Math.min(valor, saldoPendiente(loan)));
    setAbonoFor(null);
    setAbonoMonto('');
  };

  if (loans.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        No has registrado préstamos. Cuando prestes dinero, regístralo aquí para no olvidar cuánto te deben.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {loans.map(loan => {
        const pendiente = saldoPendiente(loan);
        const avance = loan.monto > 0 ? Math.min((loan.montoPagado / loan.monto) * 100, 100) : 0;
        const pagado = loan.estado === 'pagado';

        return (
          <div key={loan.id} className="border border-border rounded-lg p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium truncate">{loan.prestatario}</p>
                <p className="text-xs text-muted-foreground">
                  {loan.fecha}
                  {loan.descripcion ? ` · ${loan.descripcion}` : ''}
                </p>
              </div>
              <Badge variant={pagado ? 'default' : 'secondary'} className={pagado ? 'bg-emerald-600' : ''}>
                {pagado ? 'Pagado' : 'Pendiente'}
              </Badge>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Prestado: {formatCOP(loan.monto)}
              </span>
              <span className={pagado ? 'text-emerald-600 font-medium' : 'text-amber-600 font-medium'}>
                {pagado ? 'Recuperado' : `Te deben: ${formatCOP(pendiente)}`}
              </span>
            </div>

            <Progress value={avance} className="h-2" />
            {loan.montoPagado > 0 && !pagado && (
              <p className="text-xs text-muted-foreground">Abonado: {formatCOP(loan.montoPagado)}</p>
            )}

            {abonoFor === loan.id ? (
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  step="1"
                  placeholder="Valor del abono"
                  value={abonoMonto}
                  onChange={(e) => setAbonoMonto(e.target.value)}
                  className="h-8"
                  autoFocus
                />
                <Button size="icon" variant="default" className="h-8 w-8" onClick={() => confirmAbono(loan)}>
                  <Check className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => { setAbonoFor(null); setAbonoMonto(''); }}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                {!pagado && (
                  <Button size="sm" variant="outline" className="gap-1" onClick={() => setAbonoFor(loan.id)}>
                    <HandCoins className="h-4 w-4" />
                    Abono
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="h-10 w-10 sm:h-8 sm:w-8 p-0" onClick={() => onEdit(loan)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" className="h-10 w-10 sm:h-8 sm:w-8 p-0 text-destructive" onClick={() => onDelete(loan.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
