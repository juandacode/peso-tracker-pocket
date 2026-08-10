import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { InfoTip } from '@/components/common/InfoTip';
import { CLASIFICACIONES_MOVIMIENTO } from '@/types/fiscal';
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
    clasificacion: 'personal',
    soporteRef: '',
    titularTercero: '',
    esConciliado: false,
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
      clasificacion: form.clasificacion,
      soporteRef: form.soporteRef,
      titularTercero: form.titularTercero,
      esConciliado: form.esConciliado,
    });

    setForm({
      accountId: '',
      fecha: new Date().toISOString().split('T')[0],
      tipo: '',
      monto: '',
      descripcion: '',
      clasificacion: 'personal',
      soporteRef: '',
      titularTercero: '',
      esConciliado: false,
    });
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
        <Label className="flex items-center gap-2">
          Clasificación del movimiento
          <InfoTip title="¿Para qué clasificar?">
            <p>
              Cada movimiento del banco debe quedar clasificado para saber qué es tuyo, qué es de
              terceros y qué se puede deducir en la declaración de renta.
            </p>
            <p>El dinero de terceros suma al saldo del banco pero no a tu patrimonio ni a tus ingresos.</p>
          </InfoTip>
        </Label>
        <Select value={form.clasificacion} onValueChange={v => setForm(p => ({ ...p, clasificacion: v }))}>
          <SelectTrigger><SelectValue placeholder="Clasificación" /></SelectTrigger>
          <SelectContent>
            {CLASIFICACIONES_MOVIMIENTO.map(c => (
              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          {CLASIFICACIONES_MOVIMIENTO.find(c => c.value === form.clasificacion)?.detail}
        </p>
      </div>

      {(form.clasificacion === 'terceros' || form.clasificacion === 'terceros_arriendo' || form.clasificacion === 'terceros_negocio') && (
        <div className="space-y-2">
          <Label>¿De quién es ese dinero?</Label>
          <Input placeholder="Nombre del tercero" value={form.titularTercero} onChange={e => setForm(p => ({ ...p, titularTercero: e.target.value }))} />
          <p className="text-xs text-muted-foreground">
            Este monto entra al bolsillo de terceros: suma al saldo del banco pero no a tu patrimonio.
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          Referencia de soporte (opcional)
          <InfoTip title="Soporte del movimiento">
            <p>Número de factura electrónica, comprobante o recibo. El extracto bancario no es soporte suficiente ante la DIAN.</p>
          </InfoTip>
        </Label>
        <Input placeholder="Ej: FE-1234 / Recibo 88" value={form.soporteRef} onChange={e => setForm(p => ({ ...p, soporteRef: e.target.value }))} />
      </div>

      <div className="space-y-2">
        <Label>Descripción</Label>
        <Textarea placeholder="Describe el movimiento..." value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} rows={2} />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border p-3 gap-3">
        <div className="space-y-0.5">
          <Label className="text-sm">Conciliado con el extracto</Label>
          <p className="text-xs text-muted-foreground">Márcalo cuando lo verifiques contra el extracto del banco.</p>
        </div>
        <Switch checked={form.esConciliado} onCheckedChange={v => setForm(p => ({ ...p, esConciliado: v }))} />
      </div>

      <Button type="submit" className="w-full" disabled={!form.accountId || !form.tipo || !form.monto}>
        Registrar Movimiento
      </Button>
    </form>
  );
};
