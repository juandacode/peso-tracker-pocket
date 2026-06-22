import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Transaction } from '@/pages/Index';

interface Props {
  transactions: Transaction[];
}

const fmtUSD = (v: number) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtCOP = (v: number) => `$${v.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;

export const InvestmentTickerSummary = ({ transactions }: Props) => {
  const years = useMemo(() => {
    const set = new Set<number>();
    transactions.forEach(t => {
      if (t.type === 'compra' && t.ticker) set.add(new Date(t.date).getFullYear());
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [transactions]);

  const [year, setYear] = useState<number | null>(years[0] ?? new Date().getFullYear());

  const summary = useMemo(() => {
    const map: Record<string, { ticker: string; usd: number; cop: number; count: number }> = {};
    transactions.forEach(t => {
      if (t.type !== 'compra' || !t.ticker) return;
      if (new Date(t.date).getFullYear() !== year) return;
      const key = t.ticker;
      if (!map[key]) map[key] = { ticker: key, usd: 0, cop: 0, count: 0 };
      map[key].usd += t.amountUSD;
      map[key].cop += t.totalPesos;
      map[key].count += 1;
    });
    return Object.values(map).sort((a, b) => b.usd - a.usd);
  }, [transactions, year]);

  const totals = useMemo(() => summary.reduce(
    (acc, t) => ({ usd: acc.usd + t.usd, cop: acc.cop + t.cop, count: acc.count + t.count }),
    { usd: 0, cop: 0, count: 0 }
  ), [summary]);

  if (years.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-12">
        <p className="text-lg mb-2">Sin compras con ticker registradas</p>
        <p className="text-sm">Agrega un ticker (ej. VOO, AAPL) al registrar una compra para ver el resumen.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium">Año:</label>
        <Select value={String(year)} onValueChange={v => setYear(Number(v))}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>
            {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total USD</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-emerald-600">{fmtUSD(totals.usd)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total COP</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{fmtCOP(totals.cop)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground"># Compras</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{totals.count}</p></CardContent>
        </Card>
      </div>

      {summary.length === 0 ? (
        <div className="text-center text-muted-foreground py-12">
          <p>No hay compras con ticker en {year}.</p>
        </div>
      ) : (
        <>
          <Card>
            <CardHeader><CardTitle>Inversión por activo — {year}</CardTitle></CardHeader>
            <CardContent>
              <ChartContainer config={{ usd: { label: 'USD', color: '#10b981' } }} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={v => `$${v.toFixed(0)}`} />
                    <YAxis type="category" dataKey="ticker" width={70} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="usd" fill="#10b981" name="USD invertidos" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Detalle por activo</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-2 pr-4">Ticker</th>
                      <th className="py-2 pr-4 text-right">USD</th>
                      <th className="py-2 pr-4 text-right">COP</th>
                      <th className="py-2 pr-4 text-right"># Compras</th>
                      <th className="py-2 text-right">Precio prom. USD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.map(t => (
                      <tr key={t.ticker} className="border-b last:border-0">
                        <td className="py-2 pr-4">
                          <Badge variant="outline" className="font-mono">{t.ticker}</Badge>
                        </td>
                        <td className="py-2 pr-4 text-right font-medium text-emerald-600">{fmtUSD(t.usd)}</td>
                        <td className="py-2 pr-4 text-right">{fmtCOP(t.cop)}</td>
                        <td className="py-2 pr-4 text-right">{t.count}</td>
                        <td className="py-2 text-right">{t.usd > 0 ? fmtCOP(t.cop / t.usd) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};
