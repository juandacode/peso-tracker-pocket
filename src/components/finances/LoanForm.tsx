import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { InfoTip } from '@/components/common/InfoTip';
import { CalendarDays, User } from 'lucide-react';
import { Loan } from '@/types/loan';

interface LoanFormProps {
  onSubmit: (loan: Omit<Loan, 'id' | 'montoPagado' | 'estado'>) => void;
  onUpdate?: (id: string, loan: Omit<Loan, 'id' | 'montoPagado' | 'estado'>) => void;
  editingLoan?: Loan | null;
  onCancelEdit?: () => void;
}

export const LoanForm = ({ onSubmit, onUpdate, editingLoan, onCancelEdit }: LoanFormProps) => {
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    prestatario: '',
    descripcion: '',
    monto: '',
  });

  useEffect(() => {
    if (editingLoan) {
      setFormData({
        fecha: editingLoan.fecha,
        prestatario: editingLoan.prestatario,
        descripcion: editingLoan.descripcion,
        monto: editingLoan.monto.toString(),
      });
    }
  }, [editingLoan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.prestatario || !formData.monto) return;

    const loanData = {
      fecha: formData.fecha,
      prestatario: formData.prestatario.trim(),
      descripcion: formData.descripcion,
      monto: parseFloat(formData.monto),
    };

    if (editingLoan && onUpdate) {
      onUpdate(editingLoan.id, loanData);
    } else {
      onSubmit(loanData);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      fecha: new Date().toISOString().split('T')[0],
      prestatario: '',
      descripcion: '',
      monto: '',
    });
    onCancelEdit?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {editingLoan && (
        <div className="bg-accent/50 border border-accent rounded-lg p-3 mb-4">
          <p className="text-sm font-medium text-accent-foreground">Editando préstamo</p>
          <p className="text-xs text-muted-foreground">Modifica los campos y guarda los cambios</p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="fecha-prestamo" className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4" />
          Fecha del préstamo
        </Label>
        <Input
          id="fecha-prestamo"
          type="date"
          value={formData.fecha}
          onChange={(e) => setFormData(prev => ({ ...prev, fecha: e.target.value }))}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="prestatario" className="flex items-center gap-2">
          <User className="h-4 w-4" />
          ¿Quién te debe?
          <InfoTip title="Prestatario">
            <p>La persona o entidad a la que le prestaste el dinero. Es una <strong>cuenta por cobrar</strong>: suma a tu patrimonio mientras esté pendiente.</p>
          </InfoTip>
        </Label>
        <Input
          id="prestatario"
          placeholder="Ej: Juan Pérez"
          value={formData.prestatario}
          onChange={(e) => setFormData(prev => ({ ...prev, prestatario: e.target.value }))}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="monto-prestamo">Monto prestado (COP)</Label>
        <Input
          id="monto-prestamo"
          type="number"
          step="1"
          placeholder="0"
          value={formData.monto}
          onChange={(e) => setFormData(prev => ({ ...prev, monto: e.target.value }))}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="descripcion-prestamo">Descripción</Label>
        <Textarea
          id="descripcion-prestamo"
          placeholder="Motivo del préstamo, acuerdos, fecha pactada de pago..."
          value={formData.descripcion}
          onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
          rows={2}
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={!formData.prestatario || !formData.monto}>
          {editingLoan ? 'Guardar Cambios' : 'Registrar Préstamo'}
        </Button>
        {editingLoan && (
          <Button type="button" variant="outline" onClick={resetForm} className="px-6">
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
};
