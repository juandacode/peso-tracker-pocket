import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { InfoTip } from '@/components/common/InfoTip';
import { BankAccount, BANCOS_COLOMBIA, TIPOS_CUENTA } from '@/types/banking';

interface AccountFormProps {
  onSubmit: (account: Omit<BankAccount, 'id'>) => void;
  onUpdate?: (id: string, account: Omit<BankAccount, 'id'>) => void;
  editingAccount?: BankAccount | null;
  onCancelEdit?: () => void;
  accounts?: BankAccount[];
}

export const AccountForm = ({ onSubmit, onUpdate, editingAccount, onCancelEdit, accounts = [] }: AccountFormProps) => {
  const [form, setForm] = useState({
    nombreBanco: '',
    tipoCuenta: '',
    moneda: '' as 'USD' | 'COP' | '',
    saldoActual: '',
    descripcion: '',
    esPasivo: false,
    esTarjetaCredito: false,
    cupoTotal: '',
    cuentaPagoId: '',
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
        esTarjetaCredito: editingAccount.esTarjetaCredito ?? false,
        cupoTotal: editingAccount.cupoTotal ? String(editingAccount.cupoTotal) : '',
        cuentaPagoId: editingAccount.cuentaPagoId ?? '',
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
      esTarjetaCredito: form.esTarjetaCredito,
      cupoTotal: form.cupoTotal ? parseFloat(form.cupoTotal) : null,
      cuentaPagoId: form.cuentaPagoId || null,
    };

    if (editingAccount && onUpdate) {
      onUpdate(editingAccount.id, data);
    } else {
      onSubmit(data);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ nombreBanco: '', tipoCuenta: '', moneda: '', saldoActual: '', descripcion: '', esPasivo: false, esTarjetaCredito: false, cupoTotal: '', cuentaPagoId: '' });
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
        <Label className="flex items-center gap-2">
          {form.esTarjetaCredito ? 'Deuda actual' : 'Saldo Actual'}
          <InfoTip title={form.esTarjetaCredito ? 'Deuda de la tarjeta' : 'Saldo de la cuenta'}>
            {form.esTarjetaCredito ? (
              <p>
                En una tarjeta de crédito este valor es cuánto <strong>debes</strong> hoy. La app lo
                resta de tu patrimonio.
              </p>
            ) : (
              <p>Debe coincidir exactamente con el saldo del extracto bancario.</p>
            )}
          </InfoTip>
        </Label>
        <Input type="number" step="0.01" placeholder="0" value={form.saldoActual} onChange={e => setForm(p => ({ ...p, saldoActual: e.target.value }))} />
      </div>

      <div className="flex items-start justify-between rounded-lg border border-border p-3 gap-3">
        <div className="space-y-0.5">
          <Label className="text-sm flex items-center gap-2">
            Es tarjeta de crédito
            <InfoTip title="Tarjeta de crédito">
              <p>
                La tarjeta se registra como una cuenta cuyo saldo es la <strong>deuda</strong>. Las
                compras aumentan la deuda; los pagos desde el banco la disminuyen.
              </p>
              <p>El pago de la tarjeta no es un gasto nuevo: el gasto ya se registró en la compra.</p>
            </InfoTip>
          </Label>
          <p className="text-xs text-muted-foreground">El saldo representa la deuda y resta del patrimonio.</p>
        </div>
        <Switch
          checked={form.esTarjetaCredito}
          onCheckedChange={v =>
            setForm(p => ({ ...p, esTarjetaCredito: v, tipoCuenta: v ? 'Tarjeta de Crédito' : p.tipoCuenta }))
          }
        />
      </div>

      {form.esTarjetaCredito && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Cupo total (opcional)</Label>
            <Input type="number" step="1" placeholder="0" value={form.cupoTotal} onChange={e => setForm(p => ({ ...p, cupoTotal: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label>Cuenta con la que la pagas</Label>
            <Select value={form.cuentaPagoId} onValueChange={v => setForm(p => ({ ...p, cuentaPagoId: v }))}>
              <SelectTrigger><SelectValue placeholder="Opcional" /></SelectTrigger>
              <SelectContent>
                {accounts.filter(a => !a.esTarjetaCredito && a.id !== editingAccount?.id).map(a => (
                  <SelectItem key={a.id} value={a.id}>{a.nombreBanco} ({a.moneda})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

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
