import { useMemo, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Landmark, Scale, Download, RefreshCw } from 'lucide-react';
import { useRenta } from '@/hooks/useRenta';
import { useBanking } from '@/hooks/useBanking';
import { useTransactions } from '@/hooks/useTransactions';
import { useFinances } from '@/hooks/useFinances';
import { useToast } from '@/hooks/use-toast';
import { PatrimonioForm } from '@/components/renta/PatrimonioForm';
import { PatrimonioTable } from '@/components/renta/PatrimonioTable';
import { ComparacionPatrimonial } from '@/components/renta/ComparacionPatrimonial';
import { CorteRenta, CORTE_LABEL, PatrimonioItem } from '@/types/renta';

const cop = (n: number) =>
  n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

const ANIOS = [2024, 2025, 2026, 2027];

const Renta = () => {
  const [anio, setAnio] = useState(2026);
  const [corte, setCorte] = useState<CorteRenta>('final');
  const [editing, setEditing] = useState<PatrimonioItem | null>(null);
  const [trmInput, setTrmInput] = useState('');

  const { items, config, loading, addItem, addItems, updateItem, deleteItem, saveConfig } = useRenta(anio);
  const { accounts } = useBanking();
  const { transactions } = useTransactions();
  const { records } = useFinances();
  const { toast } = useToast();

  const itemsCorte = useMemo(() => items.filter((i) => i.corte === corte), [items, corte]);
  const totalActivos = itemsCorte.filter((i) => i.naturaleza === 'activo').reduce((s, i) => s + i.valorCop, 0);
  const totalPasivos = itemsCorte.filter((i) => i.naturaleza === 'pasivo').reduce((s, i) => s + i.valorCop, 0);

  const trm = config.trmCierre;

  const handleSaveTrm = async () => {
    const value = Number(trmInput);
    if (!value) return;
    await saveConfig({ trmCierre: value });
    setTrmInput('');
    toast({ title: 'TRM guardada', description: `Se usará ${cop(value)} para convertir los saldos en USD.` });
  };

  const handlePrecargar = async () => {
    if (!trm) {
      toast({
        title: 'Falta la TRM',
        description: 'Registra la TRM de cierre antes de precargar, para convertir los valores en USD.',
        variant: 'destructive',
      });
      return;
    }

    const nuevos: Omit<PatrimonioItem, 'id'>[] = [];

    accounts
      .filter((a) => a.activa)
      .forEach((a) => {
        const valorCop = a.moneda === 'USD' ? a.saldoActual * trm : a.saldoActual;
        nuevos.push({
          anio,
          corte,
          naturaleza: a.esPasivo ? 'pasivo' : 'activo',
          categoria: a.esPasivo ? 'Recaudo de terceros por entregar' : 'Efectivo y bancos',
          descripcion: `${a.nombreBanco} (${a.tipoCuenta})`,
          moneda: a.moneda,
          valorOrigen: a.saldoActual,
          tasaCambio: a.moneda === 'USD' ? trm : null,
          valorCop,
          origen: 'app',
          notas: 'Precargado desde Cuentas Bancarias',
        });
      });

    const porTicker = new Map<string, number>();
    transactions.forEach((t) => {
      const key = t.ticker?.trim() || 'Sin ticker';
      const signo = t.type === 'compra' ? 1 : -1;
      porTicker.set(key, (porTicker.get(key) || 0) + signo * t.amountUSD);
    });
    porTicker.forEach((usd, ticker) => {
      if (usd <= 0) return;
      nuevos.push({
        anio,
        corte,
        naturaleza: 'activo',
        categoria: 'Inversiones (acciones/ETF)',
        descripcion: `Inversión ${ticker}`,
        moneda: 'USD',
        valorOrigen: usd,
        tasaCambio: trm,
        valorCop: usd * trm,
        origen: 'app',
        notas: 'Precargado desde Inversiones USD (costo de adquisición)',
      });
    });

    if (nuevos.length === 0) {
      toast({ title: 'Nada que precargar', description: 'No hay cuentas activas ni inversiones registradas.' });
      return;
    }

    await addItems(nuevos);
    toast({
      title: 'Patrimonio precargado',
      description: `Se agregaron ${nuevos.length} registros al corte ${CORTE_LABEL[corte]}. Revísalos y ajusta lo que falte (inventario, vehículos, inmuebles).`,
    });
  };

  const handleExport = () => {
    const header = ['anio', 'corte', 'naturaleza', 'categoria', 'descripcion', 'moneda', 'valor_origen', 'trm', 'valor_cop', 'notas'];
    const rows = items.map((i) =>
      [i.anio, CORTE_LABEL[i.corte], i.naturaleza, i.categoria, i.descripcion, i.moneda, i.valorOrigen, i.tasaCambio ?? '', i.valorCop, i.notas]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(','),
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `patrimonio-renta-${anio}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-2 sm:p-4 max-w-7xl mx-auto overflow-x-hidden w-full">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">🧾 Renta</h1>
          <p className="text-muted-foreground">Control contable anual para tu declaración de renta</p>
        </div>
        <div className="flex items-end gap-2">
          <div className="space-y-1">
            <Label className="text-xs">Año fiscal</Label>
            <Select value={String(anio)} onValueChange={(v) => setAnio(Number(v))}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                {ANIOS.map((a) => (
                  <SelectItem key={a} value={String(a)}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" onClick={handleExport} disabled={items.length === 0}>
            <Download className="h-4 w-4 mr-2" /> Exportar
          </Button>
        </div>
      </div>

      <Tabs defaultValue="patrimonio" className="space-y-6">
        <TabsList className="flex w-full sm:grid sm:grid-cols-2">
          <TabsTrigger value="patrimonio" className="flex items-center gap-2">
            <Landmark className="h-4 w-4" /> Patrimonio
          </TabsTrigger>
          <TabsTrigger value="comparacion" className="flex items-center gap-2">
            <Scale className="h-4 w-4" /> Comparación
          </TabsTrigger>
        </TabsList>

        <TabsContent value="patrimonio" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>TRM de cierre {anio}</CardTitle>
              <CardDescription>
                Tasa oficial del 31 de diciembre. Se usa para valorar en pesos todo lo que tengas en USD.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-end gap-3">
              <div className="space-y-1">
                <Label className="text-xs">TRM (COP por USD)</Label>
                <Input
                  type="number"
                  step="any"
                  className="w-40"
                  placeholder={trm ? String(trm) : 'Ej. 4200'}
                  value={trmInput}
                  onChange={(e) => setTrmInput(e.target.value)}
                />
              </div>
              <Button onClick={handleSaveTrm} disabled={!trmInput}>Guardar TRM</Button>
              {trm && <p className="text-sm text-muted-foreground">Actual: {cop(trm)}</p>}
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Corte</Label>
              <Select value={corte} onValueChange={(v: CorteRenta) => { setCorte(v); setEditing(null); }}>
                <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="inicial">Enero 1 (inicial)</SelectItem>
                  <SelectItem value="final">Diciembre 31 (final)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="secondary" onClick={handlePrecargar}>
              <RefreshCw className="h-4 w-4 mr-2" /> Precargar desde la app
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total activos</CardDescription>
                <CardTitle className="text-2xl text-primary">{cop(totalActivos)}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total pasivos</CardDescription>
                <CardTitle className="text-2xl text-destructive">{cop(totalPasivos)}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Patrimonio líquido {CORTE_LABEL[corte]}</CardDescription>
                <CardTitle className="text-2xl">{cop(totalActivos - totalPasivos)}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{editing ? 'Editar registro' : 'Agregar bien o deuda'}</CardTitle>
                <CardDescription>Corte {CORTE_LABEL[corte]} de {anio}</CardDescription>
              </CardHeader>
              <CardContent>
                <PatrimonioForm
                  anio={anio}
                  corte={corte}
                  trmCierre={trm}
                  editing={editing}
                  onSubmit={addItem}
                  onUpdate={updateItem}
                  onCancelEdit={() => setEditing(null)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Detalle {CORTE_LABEL[corte]}</CardTitle>
                <CardDescription>Bienes, derechos y deudas declarables</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p className="text-sm text-muted-foreground py-6 text-center">Cargando...</p>
                ) : (
                  <PatrimonioTable items={itemsCorte} onEdit={setEditing} onDelete={deleteItem} />
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="comparacion">
          <ComparacionPatrimonial anio={anio} items={items} records={records} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Renta;