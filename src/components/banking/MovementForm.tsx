import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { BankAccount, BankMovement } from '@/types/banking';

interface MovementFormProps {
  accounts: BankAccount[];
  onSubmit: (movement: Omit<BankMovement, 'id'>) => void;
}

export const MovementForm = ({ accounts, onSubmit }: MovementFormProps) => {
  const [form, setForm] = useState({
    accountId: '',
    fecha: new Date().toISOString().split('T')[0],
    tipo: '' as 'ingreso' | 'egreso' | '',
    monto: '',
    descripcion: '',
  });

  const activeAccounts = accounts.filter(a => a.activa);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.accountId || !form.tipo || !form.monto) return;

    onSubmit({
      accountId: form.accountId,
      fecha: form.fecha,
      tipo: form.tipo as 'ingreso' | 'egreso',
      monto: parseFloat(form.monto),
      descripcion: form.descripcion,
      saldoPosterior: null,
    });

    setForm({ accountId: '', fecha: new Date().toISOString().split('T')[0], tipo: '', monto: '', descripcion: '' });
  };

  const selectedAccount = activeAccounts.find(a => a.id === form.accountId);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Cuenta</Label>
        <Select value={form.accountId} onValueChange={v => setForm(p => ({ ...p, accountId: v }))}>
          <SelectTrigger><SelectValue placeholder="Selecciona cuenta" /></SelectTrigger>
          <SelectContent>
            {activeAccounts.map(a => (
              <SelectItem key={a.id} value={a.id}>
                {a.nombreBanco} — {a.tipoCuenta} ({a.moneda})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedAccount && (
          <p className="text-xs text-muted-foreground">
            Saldo actual: {selectedAccount.moneda === 'USD' ? 'US$' : '$'}{selectedAccount.saldoActual.toLocaleString('es-CO')}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Fecha</Label>
          <Input type="date" value={form.fecha} onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))} required />
        </div>
        <div className="space-y-2">
          <Label>Tipo</Label>
          <Select value={form.tipo} onValueChange={v => setForm(p => ({ ...p, tipo: v as 'ingreso' | 'egreso' }))}>
            <SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ingreso">Ingreso</SelectItem>
              <SelectItem value="egreso">Egreso</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Monto {selectedAccount ? `(${selectedAccount.moneda})` : ''}</Label>
        <Input type="number" step="0.01" placeholder="0" value={form.monto} onChange={e => setForm(p => ({ ...p, monto: e.target.value }))} required />
      </div>

      <div className="space-y-2">
        <Label>Descripción</Label>
        <Textarea placeholder="Describe el movimiento..." value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} rows={2} />
      </div>

      <Button type="submit" className="w-full" disabled={!form.accountId || !form.tipo || !form.monto}>
        Registrar Movimiento
      </Button>
    </form>
  );
};
