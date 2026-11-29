import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend, ReferenceLine } from 'recharts';
import { FinanceRecord } from '@/types/finance';
import { buildIndependenceSeries, mesesParaCruce } from '@/lib/independence';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];
const cop = (v: number) => `$${Math.round(v).toLocaleString('es-CO')}`;
const short = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(0)}K` : String(v));

const chartConfig = {
  ingresos: { label: 'Ingresos', color: '#10b981' },
  gastos: { label: 'Gastos', color: '#ef4444' },
  pasivos: { label: 'Ingresos pasivos', color: '#f59e0b' },
  gastosProm: { label: 'Gastos (prom. 3m)', color: '#ef4444' },
  pasivosProm: { label: 'Pasivos (prom. 3m)', color: '#f59e0b' },
};

export const FinanceCharts = ({ records }: { records: FinanceRecord[] }) => {
  const series = buildIndependenceSeries(records, 3);

  if (series.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg mb-2">No hay datos para mostrar</p>
        <p className="text-sm">Registra ingresos y gastos para ver los gráficos</p>
      </div>
    );
  }

  const last = series[series.length - 1];
  const cobertura = Math.min(last.cobertura, 100);
  const brecha = Math.max(last.gastosProm - last.pasivosProm, 0);
  const meses = mesesParaCruce(series);
  const independiente = last.gastosProm > 0 && last.pasivosProm >= last.gastosProm;
  // Regla del 4%: capital que generaría tus gastos anuales
  const capitalMeta = last.gastosProm * 12 * 25;

  const catMap: Record<string, number> = {};
  records
    .filter(r => r.tipo === 'gasto' && !r.esDeTerceros)
    .forEach(r => { catMap[r.categoria] = (catMap[r.categoria] || 0) + r.monto; });
  const categoryData = Object.entries(catMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="space-y-6 w-full overflow-x-hidden">
      {/* Progreso hacia la independencia */}
      <Card>
        <CardHeader className="px-4 sm:px-6">
          <CardTitle className="text-base sm:text-lg">🎯 Independencia financiera</CardTitle>
          <CardDescription>Ingresos pasivos vs. gastos (promedio de los últimos 3 meses)</CardDescription>
        </CardHeader>
        <CardContent className="px-4 sm:px-6 space-y-4">
          <div>
            <div className="flex items-end justify-between mb-2">
              <span className="text-3xl font-bold">{last.cobertura.toFixed(0)}%</span>
              <span className="text-xs text-muted-foreground">de tus gastos cubiertos</span>
            </div>
            <Progress value={cobertura} className="h-3" />
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Gastos / mes</p>
              <p className="font-semibold truncate">{cop(last.gastosProm)}</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Pasivos / mes</p>
              <p className="font-semibold truncate text-amber-600">{cop(last.pasivosProm)}</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Te faltan / mes</p>
              <p className="font-semibold truncate">{independiente ? '$0' : cop(brecha)}</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Capital meta (4%)</p>
              <p className="font-semibold truncate">{cop(capitalMeta)}</p>
            </div>
          </div>
          <p className="text-sm rounded-lg bg-accent/50 border p-3">
            {independiente
              ? '🎉 Tus ingresos pasivos ya cubren tus gastos. ¡Punto de cruce alcanzado!'
              : meses === null
                ? 'Aún no hay una tendencia creciente de ingresos pasivos para estimar el cruce.'
                : `📈 Con la tendencia actual, cruzarías en ~${meses} ${meses === 1 ? 'mes' : 'meses'}.`}
          </p>
        </CardContent>
      </Card>

      {/* Punto de cruce */}
      <Card>
        <CardHeader className="px-4 sm:px-6">
          <CardTitle className="text-base sm:text-lg">Punto de cruce</CardTitle>
          <CardDescription>Cuando la línea amarilla supere a la roja, eres independiente</CardDescription>
        </CardHeader>
        <CardContent className="px-1 sm:px-6">
          <ChartContainer config={chartConfig} className="h-[260px] w-full">
            <LineChart data={series} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval="preserveStartEnd" minTickGap={24} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={short} width={48} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <ReferenceLine y={0} stroke="#999" />
              <Line type="monotone" dataKey="gastosProm" stroke="#ef4444" strokeWidth={2} dot={false} name="Gastos (prom. 3m)" />
              <Line type="monotone" dataKey="pasivosProm" stroke="#f59e0b" strokeWidth={2} dot={false} name="Pasivos (prom. 3m)" />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Tendencias mensuales */}
      <Card>
        <CardHeader className="px-4 sm:px-6">
          <CardTitle className="text-base sm:text-lg">Tendencias mensuales</CardTitle>
          <CardDescription>Incluye meses sin movimientos (en cero)</CardDescription>
        </CardHeader>
        <CardContent className="px-1 sm:px-6">
          <ChartContainer config={chartConfig} className="h-[260px] w-full">
            <BarChart data={series} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval="preserveStartEnd" minTickGap={24} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={short} width={48} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="ingresos" fill="#10b981" name="Ingresos" radius={[3, 3, 0, 0]} />
              <Bar dataKey="gastos" fill="#ef4444" name="Gastos" radius={[3, 3, 0, 0]} />
              <Bar dataKey="pasivos" fill="#f59e0b" name="Pasivos" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Gastos por categoría: leyenda en vez de etiquetas (no caben en 402 pt) */}
      {categoryData.length > 0 && (
        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-base sm:text-lg">Gastos por categoría</CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 space-y-4">
            <ChartContainer config={chartConfig} className="h-[220px] w-full">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2}>
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
            <ul className="space-y-1.5 text-sm">
              {categoryData.map((c, i) => (
                <li key={c.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="truncate">{c.name}</span>
                  </span>
                  <span className="text-muted-foreground shrink-0">{cop(c.value)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
