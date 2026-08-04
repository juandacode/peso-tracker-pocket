import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { PatrimonioItem } from '@/types/renta';
import { FinanceRecord } from '@/types/finance';

const cop = (n: number) =>
  n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

interface Props {
  anio: number;
  items: PatrimonioItem[];
  records: FinanceRecord[];
}

export function ComparacionPatrimonial({ anio, items, records }: Props) {
  const sum = (corte: 'inicial' | 'final', naturaleza: 'activo' | 'pasivo') =>
    items.filter((i) => i.corte === corte && i.naturaleza === naturaleza).reduce((s, i) => s + i.valorCop, 0);

  const activosIni = sum('inicial', 'activo');
  const pasivosIni = sum('inicial', 'pasivo');
  const activosFin = sum('final', 'activo');
  const pasivosFin = sum('final', 'pasivo');
  const patrimonioIni = activosIni - pasivosIni;
  const patrimonioFin = activosFin - pasivosFin;
  const variacion = patrimonioFin - patrimonioIni;

  const delAnio = records.filter((r) => new Date(r.fecha).getFullYear() === anio);
  const ingresos = delAnio.filter((r) => r.tipo === 'ingreso').reduce((s, r) => s + r.monto, 0);
  const gastos = delAnio.filter((r) => r.tipo === 'gasto').reduce((s, r) => s + r.monto, 0);
  const capacidadAhorro = ingresos - gastos;
  const diferencia = variacion - capacidadAhorro;

  const sinDatos = items.length === 0;
  const tolerancia = Math.max(500000, Math.abs(capacidadAhorro) * 0.05);
  const cuadra = Math.abs(diferencia) <= tolerancia;

  const rows = [
    { label: `Activos a Ene 1 ${anio}`, value: activosIni },
    { label: `Pasivos a Ene 1 ${anio}`, value: -pasivosIni },
    { label: `Patrimonio inicial`, value: patrimonioIni, strong: true },
    { label: `Activos a Dic 31 ${anio}`, value: activosFin },
    { label: `Pasivos a Dic 31 ${anio}`, value: -pasivosFin },
    { label: `Patrimonio final`, value: patrimonioFin, strong: true },
  ];

  return (
    <div className="space-y-6">
      {sinDatos && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Falta el patrimonio</AlertTitle>
          <AlertDescription>
            Registra primero tu patrimonio a Ene 1 y a Dic 31 de {anio} en la pestaña Patrimonio.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Variación patrimonial</CardDescription>
            <CardTitle className="text-2xl">{cop(variacion)}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Patrimonio final − patrimonio inicial</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Capacidad de ahorro declarada</CardDescription>
            <CardTitle className="text-2xl">{cop(capacidadAhorro)}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Ingresos {cop(ingresos)} − gastos {cop(gastos)} de {anio}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Diferencia por justificar</CardDescription>
            <CardTitle className={`text-2xl ${cuadra ? 'text-primary' : 'text-destructive'}`}>
              {cop(diferencia)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Variación − capacidad de ahorro</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalle del cálculo</CardTitle>
          <CardDescription>
            La DIAN compara el crecimiento de tu patrimonio con los ingresos que declaras. Si el patrimonio crece más de
            lo que tus ingresos permiten, la diferencia se presume renta gravable.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {rows.map((r) => (
              <div key={r.label} className="flex justify-between py-2 text-sm">
                <span className={r.strong ? 'font-semibold' : 'text-muted-foreground'}>{r.label}</span>
                <span className={r.strong ? 'font-semibold' : ''}>{cop(r.value)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {!sinDatos && (
        <Alert variant={cuadra ? 'default' : 'destructive'}>
          {cuadra ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
          <AlertTitle>{cuadra ? 'La comparación patrimonial cuadra' : 'Hay una diferencia sin justificar'}</AlertTitle>
          <AlertDescription>
            {cuadra
              ? 'El crecimiento de tu patrimonio es consistente con los ingresos y gastos registrados.'
              : diferencia > 0
                ? 'Tu patrimonio creció más de lo que explican tus ingresos. Revisa si falta registrar ingresos, o si incluiste como propio dinero de terceros (debe ir como pasivo "Recaudo de terceros por entregar").'
                : 'Tu patrimonio creció menos de lo que explican tus ingresos. Revisa si falta registrar gastos, costos (fletes, mercancía) o si algún activo quedó sin registrar a Dic 31.'}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}