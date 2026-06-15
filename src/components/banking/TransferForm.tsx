import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { ArrowRightLeft, DollarSign, CalendarDays } from 'lucide-react';
import { BankAccount } from '@/types/banking';

interface TransferFormProps {
  accounts: BankAccount[];
  onSubmit: (data: {
    accountId: string;
    fecha: string;
    montoCOP: number;
    montoUSD: number;
    precioDolar: number;
    descripcion: string;
  }) => Promise<void> | void;
}

export const TransferForm = ({ accounts, onSubmit }: TransferFormProps) => {
  const [form, setForm] = useState({
    accountId: '',
    fecha: new Date().toISOString().split('T')[0],
    montoUSD: '',
    precioDolar: '',
    descripcion: '',
  });

  const copAccounts = accounts.filter(a => a.activa && a.moneda === 'COP');
  const selectedAccount = copAccounts.find(a => a.id === form.accountId);

  const montoCOP = form.montoUSD && form.precioDolar
    ? parseFloat(form.montoUSD) * parseFloat(form.precioDolar)
    : 0;

  const insufficient = selectedAccount && montoCOP > selectedAccount.saldoActual;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.accountId || !form.montoUSD || !form.precioDolar || montoCOP <= 0) return;

    await onSubmit({
      accountId: form.accountId,
      fecha: form.fecha,
      montoCOP,
      montoUSD: parseFloat(form.montoUSD),
      precioDolar: parseFloat(form.precioDolar),
      descripcion: form.descripcion,
    });

    setForm({
      accountId: '',
      fecha: new Date().toISOString().split('T')[0],
      montoUSD: '',
      precioDolar: '',
      descripcion: '',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        Registra el traspaso desde una cuenta en COP hacia tu portafolio de Inversiones USD. Se creará un <strong>egreso</strong> en el banco y una <strong>compra</strong> en USD vinculada.
      </div>

      <div className="space-y-2">
        <Label>Cuenta de origen (COP)</Label>
        <Select value={form.accountId} onValueChange={v => setForm(p => ({ ...p, accountId: v }))}>
          <SelectTrigger><SelectValue placeholder="Selecciona la cuenta" /></SelectTrigger>
          <SelectContent>
            {copAccounts.map(a => (
              <SelectItem key={a.id} value={a.id}>
                {a.nombreBanco} — {a.tipoCuenta}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedAccount && (
          <p className="text-xs text-muted-foreground">
            Saldo actual: ${selectedAccount.saldoActual.toLocaleString('es-CO')} COP
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />Fecha</Label>
        <Input type="date" value={form.fecha} onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-2"><DollarSign className="h-4 w-4" />Monto USD</Label>
          <Input
            type="number"
            step="0.01"
            placeholder="0.00"
            value={form.montoUSD}
            onChange={e => setForm(p => ({ ...p, montoUSD: e.target.value }))}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Precio Dólar (COP)</Label>
          <Input
            type="number"
            step="0.01"
            placeholder="4000"
            value={form.precioDolar}
            onChange={e => setForm(p => ({ ...p, precioDolar: e.target.value }))}
            required
          />
        </div>
      </div>

      {montoCOP > 0 && (
        <Card className={`p-3 ${insufficient ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
          <div className={`text-sm ${insufficient ? 'text-red-800' : 'text-green-800'}`}>
            <strong>Total a debitar: </strong>
            ${montoCOP.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} COP
            {insufficient && <div className="mt-1 text-xs">⚠️ Saldo insuficiente en la cuenta seleccionada.</div>}
          </div>
        </Card>
      )}

      <div className="space-y-2">
        <Label>Descripción (opcional)</Label>
        <Textarea
          placeholder="Ej. Compra USDT en Binance"
          value={form.descripcion}
          onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))}
          rows={2}
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={!form.accountId || !form.montoUSD || !form.precioDolar || montoCOP <= 0 || !!insufficient}
      >
        <ArrowRightLeft className="h-4 w-4 mr-2" />
        Registrar Traslado
      </Button>
    </form>
  );
};