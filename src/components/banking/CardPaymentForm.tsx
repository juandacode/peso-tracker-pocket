import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { InfoTip } from '@/components/common/InfoTip';
import { BankAccount } from '@/types/banking';

interface CardPaymentFormProps {
  accounts: BankAccount[];
  onSubmit: (data: { cardId: string; bankId: string; fecha: string; monto: number; descripcion: string }) => void;
}

export const CardPaymentForm = ({ accounts, onSubmit }: CardPaymentFormProps) => {
  const cards = accounts.filter(a => a.activa && a.esTarjetaCredito);
  const banks = accounts.filter(a => a.activa && !a.esTarjetaCredito);

  const [form, setForm] = useState({
    cardId: '',
    bankId: '',
    fecha: new Date().toISOString().split('T')[0],
    monto: '',
    descripcion: '',
  });

  const card = cards.find(c => c.id === form.cardId);
  const bank = banks.find(b => b.id === form.bankId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.cardId || !form.bankId || !form.monto) return;
    onSubmit({
      cardId: form.cardId,
      bankId: form.bankId,
      fecha: form.fecha,
      monto: parseFloat(form.monto),
      descripcion: form.descripcion,
    });
    setForm({ cardId: '', bankId: '', fecha: new Date().toISOString().split('T')[0], monto: '', descripcion: '' });
  };

  if (cards.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Primero crea una cuenta marcada como <strong>tarjeta de crédito</strong> en la pestaña Cuentas.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          Tarjeta a pagar
          <InfoTip title="Pago de tarjeta">
            <p>
              El pago <strong>no es un gasto nuevo</strong>: el gasto ya quedó registrado cuando
              compraste con la tarjeta. Aquí solo mueves plata del banco a la deuda.
            </p>
          </InfoTip>
        </Label>
        <Select value={form.cardId} onValueChange={v => setForm(p => ({ ...p, cardId: v, bankId: p.bankId || cards.find(c => c.id === v)?.cuentaPagoId || '' }))}>
          <SelectTrigger><SelectValue placeholder="Selecciona la tarjeta" /></SelectTrigger>
          <SelectContent>
            {cards.map(c => <SelectItem key={c.id} value={c.id}>{c.nombreBanco} ({c.moneda})</SelectItem>)}
          </SelectContent>
        </Select>
        {card && (
          <p className="text-xs text-muted-foreground">
            Deuda actual: {card.moneda === 'USD' ? 'US$' : '$'}{card.saldoActual.toLocaleString('es-CO')}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Cuenta desde la que pagas</Label>
        <Select value={form.bankId} onValueChange={v => setForm(p => ({ ...p, bankId: v }))}>
          <SelectTrigger><SelectValue placeholder="Selecciona la cuenta" /></SelectTrigger>
          <SelectContent>
            {banks.map(b => <SelectItem key={b.id} value={b.id}>{b.nombreBanco} — {b.tipoCuenta} ({b.moneda})</SelectItem>)}
          </SelectContent>
        </Select>
        {bank && (
          <p className="text-xs text-muted-foreground">
            Saldo disponible: {bank.moneda === 'USD' ? 'US$' : '$'}{bank.saldoActual.toLocaleString('es-CO')}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Fecha</Label>
          <Input type="date" value={form.fecha} onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))} required />
        </div>
        <div className="space-y-2">
          <Label>Monto pagado</Label>
          <Input type="number" step="0.01" placeholder="0" value={form.monto} onChange={e => setForm(p => ({ ...p, monto: e.target.value }))} required />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Descripción (opcional)</Label>
        <Textarea rows={2} placeholder="Ej: Pago total extracto agosto" value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} />
      </div>

      <Button type="submit" className="w-full" disabled={!form.cardId || !form.bankId || !form.monto}>
        Registrar Pago de Tarjeta
      </Button>
    </form>
  );
};