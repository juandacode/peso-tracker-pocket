
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Transaction } from '@/pages/Index';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface InvestmentChartsProps {
  transactions: Transaction[];
}

export const InvestmentCharts = ({ transactions }: InvestmentChartsProps) => {
  // Preparar datos para gráfico de evolución temporal
  const timelineData = [...transactions]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .reduce((acc, transaction, index) => {
      const prevBalance = index > 0 ? acc[index - 1].balanceUSD : 0;
      const balanceChange = transaction.type === 'compra' ? transaction.amountUSD : -transaction.amountUSD;
      
      acc.push({
        date: format(new Date(transaction.date), 'dd/MM', { locale: es }),
        fullDate: transaction.date,
        balanceUSD: prevBalance + balanceChange,
        dollarPrice: transaction.dollarPrice,
        transaction: transaction.type,
        amount: transaction.amountUSD
      });
      
      return acc;
    }, [] as any[]);

  // Datos para gráfico de precios del dólar
  const dollarPriceData = [...transactions]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(t => ({
      date: format(new Date(t.date), 'dd/MM', { locale: es }),
      price: t.dollarPrice,
      type: t.type
    }));

  // Datos para gráfico de distribución por tipo
  const compras = transactions.filter(t => t.type === 'compra').reduce((sum, t) => sum + t.amountUSD, 0);
  const retiros = transactions.filter(t => t.type === 'retiro').reduce((sum, t) => sum + t.amountUSD, 0);
  
  const distributionData = [
    { name: 'Compras', value: compras, color: '#10b981' },
    { name: 'Retiros', value: retiros, color: '#ef4444' }
  ];

  // Datos mensuales
  const monthlyData = transactions.reduce((acc, transaction) => {
    const month = format(new Date(transaction.date), 'MMM yyyy', { locale: es });
    if (!acc[month]) {
      acc[month] = { month, compras: 0, retiros: 0 };
    }
    
    if (transaction.type === 'compra') {
      acc[month].compras += transaction.amountUSD;
    } else {
      acc[month].retiros += transaction.amountUSD;
    }
    
    return acc;
  }, {} as Record<string, any>);

  const monthlyChartData = Object.values(monthlyData);

  // Resumen anual por ticker (solo compras con ticker)
  const currentYear = new Date().getFullYear();
  const tickerYearMap = transactions.reduce((acc, t) => {
    if (!t.ticker) return acc;
    const year = new Date(t.date).getFullYear();
    if (year !== currentYear) return acc;
    if (t.type !== 'compra') return acc;
    if (!acc[t.ticker]) acc[t.ticker] = { ticker: t.ticker, usd: 0, cop: 0, count: 0 };
    acc[t.ticker].usd += t.amountUSD;
    acc[t.ticker].cop += t.totalPesos;
    acc[t.ticker].count += 1;
    return acc;
  }, {} as Record<string, { ticker: string; usd: number; cop: number; count: number }>);
  const tickerYearData = Object.values(tickerYearMap).sort((a, b) => b.usd - a.usd);

  const chartConfig = {
    balanceUSD: {
      label: "Balance USD",
      color: "#2563eb",
    },
    dollarPrice: {
      label: "Precio Dólar",
      color: "#dc2626",
    },
    compras: {
      label: "Compras",
      color: "#10b981",
    },
    retiros: {
      label: "Retiros",
      color: "#ef4444",
    },
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center text-gray-500 py-12">
        <p className="text-lg mb-2">No hay datos para mostrar</p>
        <p className="text-sm">Registra algunas transacciones para ver los gráficos</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Evolución del Balance */}
      <Card>
        <CardHeader>
          <CardTitle>Evolución del Balance en USD</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line 
                  type="monotone" 
                  dataKey="balanceUSD" 
                  stroke="var(--color-balanceUSD)" 
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Precio del Dólar en el Tiempo */}
        <Card>
          <CardHeader>
            <CardTitle>Evolución Precio del Dólar</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dollarPriceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[2500, 5000]} ticks={[2500, 3000, 3500, 4000, 4500, 5000]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="var(--color-dollarPrice)" 
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Distribución Compras vs Retiros */}
        <Card>
          <CardHeader>
            <CardTitle>Distribución de Operaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: $${value.toFixed(2)}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Análisis Mensual */}
      <Card>
        <CardHeader>
          <CardTitle>Análisis Mensual</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="compras" fill="var(--color-compras)" name="Compras" />
                <Bar dataKey="retiros" fill="var(--color-retiros)" name="Retiros" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Inversión por Ticker (año actual) */}
      {tickerYearData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Inversión por Activo — {currentYear}</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{ usd: { label: 'USD invertidos', color: '#10b981' } }} className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tickerYearData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={v => `$${v.toFixed(0)}`} />
                  <YAxis type="category" dataKey="ticker" width={70} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="usd" fill="#10b981" name="USD invertidos" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
            <div className="mt-4 space-y-1 text-sm">
              {tickerYearData.map(t => (
                <div key={t.ticker} className="flex justify-between border-b py-1">
                  <span className="font-mono font-medium">{t.ticker}</span>
                  <span className="text-muted-foreground">
                    {t.count} compras · ${t.usd.toFixed(2)} USD · ${t.cop.toLocaleString('es-CO', { maximumFractionDigits: 0 })} COP
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
