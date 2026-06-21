import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { BankAccount, BANCOS_COLOMBIA, TIPOS_CUENTA } from '@/types/banking';

interface AccountFormProps {
  onSubmit: (account: Omit<BankAccount, 'id'>) => void;
  onUpdate?: (id: string, account: Omit<BankAccount, 'id'>) => void;
  editingAccount?: BankAccount | null;
  onCancelEdit?: () => void;
}

export const AccountForm = ({ onSubmit, onUpdate, editingAccount, onCancelEdit }: AccountFormProps) => {
  const [form, setForm] = useState({
    nombreBanco: '',
    tipoCuenta: '',
    moneda: '' as 'USD' | 'COP' | '',
    saldoActual: '',
    descripcion: '',
    esPasivo: false,
  });

  useEffect(() => {
    if (editingAccount) {
      setForm({
        nombreBanco: editingAccount.nombreBanco,
        tipoCuenta: editingAccount.tipoCuenta,
        moneda: editingAccount.moneda,
        saldoActual: editingAccount.saldoActual.toString(),
        descripcion: editingAccount.descripcion,
        esPasivo: editingAccount.esPasivo ?? false,
      });
    }
  }, [editingAccount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombreBanco || !form.tipoCuenta || !form.moneda) return;

    const data: Omit<BankAccount, 'id'> = {
      nombreBanco: form.nombreBanco,
      tipoCuenta: form.tipoCuenta,
      moneda: form.moneda as 'USD' | 'COP',
      saldoActual: parseFloat(form.saldoActual) || 0,
      descripcion: form.descripcion,
      activa: true,
      esPasivo: form.esPasivo,
    };

    if (editingAccount && onUpdate) {
      onUpdate(editingAccount.id, data);
    } else {
      onSubmit(data);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ nombreBanco: '', tipoCuenta: '', moneda: '', saldoActual: '', descripcion: '', esPasivo: false });
    onCancelEdit?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {editingAccount && (
        <div className="bg-accent/50 border border-accent rounded-lg p-3">
          <p className="text-sm font-medium text-accent-foreground">Editando cuenta</p>
        </div>
      )}

      <div className="space-y-2">
        <Label>Banco</Label>
        <Select value={form.nombreBanco} onValueChange={v => setForm(p => ({ ...p, nombreBanco: v }))}>
          <SelectTrigger><SelectValue placeholder="Selecciona el banco" /></SelectTrigger>
          <SelectContent>
            {BANCOS_COLOMBIA.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Tipo de Cuenta</Label>
          <Select value={form.tipoCuenta} onValueChange={v => setForm(p => ({ ...p, tipoCuenta: v }))}>
            <SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
            <SelectContent>
              {TIPOS_CUENTA.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Moneda</Label>
          <Select value={form.moneda} onValueChange={v => setForm(p => ({ ...p, moneda: v as 'USD' | 'COP' }))}>
            <SelectTrigger><SelectValue placeholder="Moneda" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="COP">COP 🇨🇴</SelectItem>
              <SelectItem value="USD">USD 🇺🇸</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Saldo Actual</Label>
        <Input type="number" step="0.01" placeholder="0" value={form.saldoActual} onChange={e => setForm(p => ({ ...p, saldoActual: e.target.value }))} />
      </div>

      <div className="space-y-2">
        <Label>Descripción (opcional)</Label>
        <Textarea placeholder="Ej: Cuenta nómina..." value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} rows={2} />
      </div>

      <div className="flex items-start justify-between rounded-lg border border-border p-3 gap-3">
        <div className="space-y-0.5">
          <Label className="text-sm">Cuenta "Por Entregar" / Dinero de terceros</Label>
          <p className="text-xs text-muted-foreground">
            Marca esta opción si el saldo (o parte de él) no es tuyo. Se restará del patrimonio.
          </p>
        </div>
        <Switch checked={form.esPasivo} onCheckedChange={v => setForm(p => ({ ...p, esPasivo: v }))} />
      </div>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={!form.nombreBanco || !form.tipoCuenta || !form.moneda}>
          {editingAccount ? 'Guardar Cambios' : 'Agregar Cuenta'}
        </Button>
        {editingAccount && <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>}
      </div>
    </form>
  );
};
