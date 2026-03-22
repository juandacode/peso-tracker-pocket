import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { FinanceRecord } from '@/types/finance';
import { format, parseISO, startOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';

interface FinanceChartsProps {
  records: FinanceRecord[];
}

export const FinanceCharts = ({ records }: FinanceChartsProps) => {
  if (records.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg mb-2">No hay datos para mostrar</p>
        <p className="text-sm">Registra ingresos y gastos para ver los gráficos</p>
      </div>
    );
  }

  // Monthly aggregation
  const monthlyMap: Record<string, { month: string; ingresos: number; gastos: number; inversiones: number; ingresosPasivos: number }> = {};
  
  records.forEach(r => {
    const key = format(startOfMonth(parseISO(r.fecha)), 'yyyy-MM');
    if (!monthlyMap[key]) {
      monthlyMap[key] = { month: format(parseISO(r.fecha), 'MMM yyyy', { locale: es }), ingresos: 0, gastos: 0, inversiones: 0, ingresosPasivos: 0 };
    }
    if (r.tipo === 'ingreso') {
      monthlyMap[key].ingresos += r.monto;
      if (r.esIngresoPasivo) monthlyMap[key].ingresosPasivos += r.monto;
    } else if (r.tipo === 'gasto') {
      monthlyMap[key].gastos += r.monto;
    } else if (r.tipo === 'inversion') {
      monthlyMap[key].inversiones += r.monto;
    }
  });

  const monthlyData = Object.entries(monthlyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v);

  // Crossover chart
  const crossoverData = monthlyData.map((m, i) => {
    const avgGastos = monthlyData.slice(0, i + 1).reduce((s, d) => s + d.gastos, 0) / (i + 1);
    const avgPasivos = monthlyData.slice(0, i + 1).reduce((s, d) => s + d.ingresosPasivos, 0) / (i + 1);
    return {
      month: m.month,
      ingresosTotales: m.ingresos,
      gastosMensuales: Math.round(avgGastos),
      ingresosPasivos: Math.round(avgPasivos),
    };
  });

  // Category breakdown for expenses
  const catMap: Record<string, number> = {};
  records.filter(r => r.tipo === 'gasto').forEach(r => {
    catMap[r.categoria] = (catMap[r.categoria] || 0) + r.monto;
  });
  const categoryData = Object.entries(catMap).map(([name, value]) => ({ name, value }));
  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  const chartConfig = {
    ingresos: { label: 'Ingresos', color: '#10b981' },
    gastos: { label: 'Gastos', color: '#ef4444' },
    inversiones: { label: 'Inversiones', color: '#f59e0b' },
    ingresosTotales: { label: 'Ingresos Totales', color: '#10b981' },
    ingresosPasivos: { label: 'Ingresos Pasivos', color: '#f59e0b' },
    gastosMensuales: { label: 'Gastos Mensuales (promedio)', color: '#ef4444' },
  };

  return (
    <div className="space-y-6 w-full overflow-x-hidden">
      {/* Monthly Trends */}
      <Card>
        <CardHeader className="px-3 sm:px-6">
          <CardTitle className="text-base sm:text-lg">Tendencias Mensuales</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Ingresos vs Gastos vs Inversiones mes a mes</CardDescription>
        </CardHeader>
        <CardContent className="px-1 sm:px-6">
          <ChartContainer config={chartConfig} className="h-[300px] sm:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="ingresos" fill="#10b981" name="Ingresos" />
                <Bar dataKey="gastos" fill="#ef4444" name="Gastos" />
                <Bar dataKey="inversiones" fill="#f59e0b" name="Inversiones" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Crossover Point */}
      <Card>
        <CardHeader className="px-3 sm:px-6">
          <CardTitle className="text-base sm:text-lg">🎯 Punto de Cruce — Independencia Financiera</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Cuando tus ingresos pasivos superen tus gastos mensuales, habrás alcanzado la independencia financiera
          </CardDescription>
        </CardHeader>
        <CardContent className="px-1 sm:px-6">
          <ChartContainer config={chartConfig} className="h-[300px] sm:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={crossoverData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="ingresosTotales" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Ingresos Totales" />
                <Line type="monotone" dataKey="gastosMensuales" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} name="Gastos Mensuales (prom.)" />
                <Line type="monotone" dataKey="ingresosPasivos" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Ingresos Pasivos (prom.)" />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
          {crossoverData.length > 0 && (
            <div className="mt-4 p-3 sm:p-4 rounded-lg bg-accent/50 border">
              <p className="text-xs sm:text-sm font-medium">
                {crossoverData[crossoverData.length - 1].ingresosPasivos >= crossoverData[crossoverData.length - 1].gastosMensuales
                  ? '🎉 ¡Felicidades! Tus ingresos pasivos cubren tus gastos. ¡Has alcanzado el punto de cruce!'
                  : `📊 Tus ingresos pasivos cubren el ${Math.round((crossoverData[crossoverData.length - 1].ingresosPasivos / (crossoverData[crossoverData.length - 1].gastosMensuales || 1)) * 100)}% de tus gastos mensuales. ¡Sigue avanzando!`
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      {categoryData.length > 0 && (
        <Card>
          <CardHeader className="px-3 sm:px-6">
            <CardTitle className="text-base sm:text-lg">Gastos por Categoría</CardTitle>
          </CardHeader>
          <CardContent className="px-1 sm:px-6">
            <ChartContainer config={chartConfig} className="h-[300px] sm:h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius="70%"
                    dataKey="value"
                  >
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};