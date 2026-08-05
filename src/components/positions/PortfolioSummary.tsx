import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Position } from '@/types/positions';
import { Transaction } from '@/pages/Index';
import { buildHoldings, usdDisponible, usdIngresado, usdAsignado } from '@/lib/portfolio';

interface Props {
  positions: Position[];
  transactions: Transaction[];
}

const fmtUSD = (v: number) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtCOP = (v: number) => `$${v.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;

export const PortfolioSummary = ({ positions, transactions }: Props) => {
  const years = useMemo(() => {
    const set = new Set<number>();
    positions.forEach(p => set.add(new Date(p.fecha).getFullYear()));
    return Array.from(set).sort((a, b) => b - a);
  }, [positions]);

  const [year, setYear] = useState<string>('all');
  const selectedYear = year === 'all' ? null : parseInt(year, 10);

  const holdings = useMemo(() => buildHoldings(positions, selectedYear), [positions, selectedYear]);

  const totals = useMemo(
    () =>
      holdings.reduce(
        (acc, h) => ({ usd: acc.usd + h.costoUsd, cop: acc.cop + h.costoCop, ops: acc.ops + h.operaciones }),
        { usd: 0, cop: 0, ops: 0 }
      ),
    [holdings]
  );

  const disponible = usdDisponible(transactions, positions);
  const ingresado = usdIngresado(transactions);
  const asignado = usdAsignado(positions);

  const chartData = holdings.filter(h => h.costoUsd > 0).map(h => ({ ticker: h.ticker, usd: h.costoUsd }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Dólares ingresados</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{fmtUSD(ingresado)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Invertido en activos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-600">{fmtUSD(asignado)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Efectivo disponible</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${disponible < 0 ? 'text-destructive' : 'text-emerald-600'}`}>
              {fmtUSD(disponible)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h3 className="text-lg font-semibold">Costo por activo</h3>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Acumulado (todo)</SelectItem>
            {years.map(y => (
              <SelectItem key={y} value={y.toString()}>
                Año {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {holdings.length === 0 ? (
        <p className="text-center text-muted-foreground py-10">Sin operaciones registradas en este periodo.</p>
      ) : (
        <>
          {chartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Inversión por activo (USD)</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={{ usd: { label: 'USD', color: 'hsl(var(--chart-1))' } }} className="h-[260px] w-full">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="ticker" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} width={70} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="usd" fill="var(--color-usd)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 pr-3">Ticker</th>
                  <th className="py-2 pr-3 text-right">Acciones</th>
                  <th className="py-2 pr-3 text-right">Costo USD</th>
                  <th className="py-2 pr-3 text-right">Precio prom. acción</th>
                  <th className="py-2 pr-3 text-right">Costo COP</th>
                  <th className="py-2 text-right">Ops.</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map(h => (
                  <tr key={h.ticker} className="border-b last:border-0">
                    <td className="py-2 pr-3">
                      <span className="font-medium">{h.ticker}</span>
                      {h.nombre && <span className="block text-xs text-muted-foreground">{h.nombre}</span>}
                    </td>
                    <td className="py-2 pr-3 text-right">{h.acciones.toLocaleString('en-US', { maximumFractionDigits: 6 })}</td>
                    <td className="py-2 pr-3 text-right">{fmtUSD(h.costoUsd)}</td>
                    <td className="py-2 pr-3 text-right">{fmtUSD(h.precioPromedioUsd)}</td>
                    <td className="py-2 pr-3 text-right">{fmtCOP(h.costoCop)}</td>
                    <td className="py-2 text-right">{h.operaciones}</td>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <td className="py-2 pr-3">Total</td>
                  <td className="py-2 pr-3" />
                  <td className="py-2 pr-3 text-right">{fmtUSD(totals.usd)}</td>
                  <td className="py-2 pr-3" />
                  <td className="py-2 pr-3 text-right">{fmtCOP(totals.cop)}</td>
                  <td className="py-2 text-right">{totals.ops}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};