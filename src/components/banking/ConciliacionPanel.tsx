import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { BankAccount, BankMovement } from '@/types/banking';
import { getClasifMov } from '@/types/fiscal';
import { AlertTriangle, CheckCircle2, FileSpreadsheet } from 'lucide-react';

interface Props {
  accounts: BankAccount[];
  movements: BankMovement[];
  onSetConciliado: (ids: string[], value: boolean) => Promise<void>;
}

const signed = (m: BankMovement) => (m.tipo === 'ingreso' ? m.monto : -m.monto);

export const ConciliacionPanel = ({ accounts, movements, onSetConciliado }: Props) => {
  const { toast } = useToast();
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7));
  const [extracto, setExtracto] = useState('');
  const [soloPendientes, setSoloPendientes] = useState(false);

  const account = accounts.find(a => a.id === (accountId || accounts[0]?.id));
  const fmt = (n: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: account?.moneda ?? 'COP', maximumFractionDigits: 2 }).format(n);

  const data = useMemo(() => {
    if (!account) return null;
    const accMovs = movements.filter(m => m.accountId === account.id);
    const delMes = accMovs.filter(m => m.fecha.slice(0, 7) === mes).sort((a, b) => a.fecha.localeCompare(b.fecha));
    const posteriores = accMovs.filter(m => m.fecha.slice(0, 7) > mes).reduce((s, m) => s + signed(m), 0);
    const neto = delMes.reduce((s, m) => s + signed(m), 0);
    const saldoFinal = account.saldoActual - posteriores;
    const saldoInicial = saldoFinal - neto;
    const entradas = delMes.filter(m => m.tipo === 'ingreso').reduce((s, m) => s + m.monto, 0);
    const salidas = delMes.filter(m => m.tipo === 'egreso').reduce((s, m) => s + m.monto, 0);
    return { delMes, saldoInicial, saldoFinal, entradas, salidas,
      pendientes: delMes.filter(m => !m.esConciliado),
      sinSoporte: delMes.filter(m => !m.soporteRef) };
  }, [account, movements, mes]);

  if (!account || !data) {
    return <Card><CardContent className="py-8 text-center text-muted-foreground">Crea una cuenta para conciliar.</CardContent></Card>;
  }

  const extractoNum = extracto === '' ? null : Number(extracto);
  const diferencia = extractoNum === null ? null : extractoNum - data.saldoFinal;
  const lista = soloPendientes ? data.pendientes : data.delMes;

  const toggle = async (ids: string[], value: boolean) => {
    try { await onSetConciliado(ids, value); }
    catch { toast({ title: 'No se pudo guardar', variant: 'destructive' }); }
  };

  const exportar = () => {
    const rows = data.delMes.map(m => ({
      Fecha: m.fecha, Tipo: m.tipo === 'ingreso' ? 'Entrada' : 'Salida', Monto: m.monto,
      Descripción: m.descripcion, Clasificación: getClasifMov(m.clasificacion)?.label ?? m.clasificacion,
      Titular: m.titularTercero, Soporte: m.soporteRef, Conciliado: m.esConciliado ? 'Sí' : 'No',
    }));
    const resumen = [
      { Concepto: 'Cuenta', Valor: account.nombreBanco }, { Concepto: 'Mes', Valor: mes },
      { Concepto: 'Saldo inicial', Valor: data.saldoInicial }, { Concepto: 'Entradas', Valor: data.entradas },
      { Concepto: 'Salidas', Valor: data.salidas }, { Concepto: 'Saldo calculado', Valor: data.saldoFinal },
      { Concepto: 'Saldo extracto', Valor: extractoNum ?? '' }, { Concepto: 'Diferencia', Valor: diferencia ?? '' },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resumen), 'Resumen');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Movimientos');
    XLSX.writeFile(wb, `conciliacion_${account.nombreBanco}_${mes}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cierre mensual</CardTitle>
          <CardDescription>Compara el saldo de la app con el extracto del banco</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Cuenta</Label>
              <Select value={account.id} onValueChange={setAccountId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {accounts.map(a => <SelectItem key={a.id} value={a.id}>{a.nombreBanco} ({a.moneda})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="conc-mes">Mes</Label>
              <Input id="conc-mes" type="month" value={mes} onChange={e => setMes(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="conc-extracto">Saldo según extracto</Label>
              <Input id="conc-extracto" type="number" inputMode="decimal" value={extracto} onChange={e => setExtracto(e.target.value)} placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <div className="rounded-md border p-3"><p className="text-muted-foreground">Saldo inicial</p><p className="font-semibold">{fmt(data.saldoInicial)}</p></div>
            <div className="rounded-md border p-3"><p className="text-muted-foreground">Entradas</p><p className="font-semibold text-green-600">{fmt(data.entradas)}</p></div>
            <div className="rounded-md border p-3"><p className="text-muted-foreground">Salidas</p><p className="font-semibold text-red-600">{fmt(data.salidas)}</p></div>
            <div className="rounded-md border p-3"><p className="text-muted-foreground">Saldo calculado</p><p className="font-semibold">{fmt(data.saldoFinal)}</p></div>
          </div>
          {diferencia !== null && (
            Math.abs(diferencia) < 0.01 ? (
              <div className="flex items-center gap-2 rounded-md bg-green-500/10 p-3 text-green-700 text-sm">
                <CheckCircle2 className="h-4 w-4" /> El saldo cuadra con el extracto.
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-md bg-red-500/10 p-3 text-red-700 text-sm">
                <AlertTriangle className="h-4 w-4" /> Diferencia de {fmt(diferencia)}: {diferencia > 0 ? 'falta registrar entradas' : 'falta registrar salidas'} o hay un monto errado.
              </div>
            )
          )}
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-amber-700">{data.pendientes.length} sin conciliar</span>
            <span className="rounded-full bg-muted px-3 py-1">{data.sinSoporte.length} sin soporte</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Movimientos del mes</CardTitle>
            <CardDescription>Marca cada uno al verlo en el extracto</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setSoloPendientes(v => !v)}>
              {soloPendientes ? 'Ver todos' : 'Solo pendientes'}
            </Button>
            <Button size="sm" disabled={data.pendientes.length === 0} onClick={() => toggle(data.pendientes.map(m => m.id), true)}>
              Conciliar todos
            </Button>
            <Button variant="outline" size="sm" onClick={exportar}>
              <FileSpreadsheet className="h-4 w-4 mr-1" /> Excel
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {lista.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground text-sm">No hay movimientos para mostrar.</p>
          ) : (
            <ul className="divide-y">
              {lista.map(m => (
                <li key={m.id} className="flex items-center gap-3 py-2">
                  <Checkbox checked={m.esConciliado} onCheckedChange={v => toggle([m.id], v === true)} aria-label={`Conciliar ${m.descripcion || m.fecha}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{m.descripcion || 'Sin descripción'}</p>
                    <p className="text-xs text-muted-foreground">
                      {m.fecha} · {getClasifMov(m.clasificacion)?.label ?? m.clasificacion}
                      {!m.soporteRef && <span className="text-amber-600"> · sin soporte</span>}
                    </p>
                  </div>
                  <span className={`text-sm font-semibold ${m.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'}`}>
                    {m.tipo === 'ingreso' ? '+' : '-'}{fmt(m.monto)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
