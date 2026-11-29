import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FinanceRecord } from '@/types/finance';
import { TrendingUp, TrendingDown, Wallet, Zap } from 'lucide-react';

interface FinanceSummaryCardsProps {
  records: FinanceRecord[];
}

export const FinanceSummaryCards = ({ records }: FinanceSummaryCardsProps) => {
  const own = records.filter(r => !r.esDeTerceros);
  const totalIngresos = own.filter(r => r.tipo === 'ingreso').reduce((s, r) => s + r.monto, 0);
  const totalGastos = own.filter(r => r.tipo === 'gasto').reduce((s, r) => s + r.monto, 0);
  const balance = totalIngresos - totalGastos;
  const ingresosPasivos = own.filter(r => r.tipo === 'ingreso' && r.esIngresoPasivo).reduce((s, r) => s + r.monto, 0);

  const fmt = (v: number) => `$${v.toLocaleString('es-CO')}`;

  const cards = [
    { title: 'Total Ingresos', value: fmt(totalIngresos), icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'Total Gastos', value: fmt(totalGastos), icon: TrendingDown, color: 'text-red-500', bg: 'bg-red-50' },
    { title: 'Balance', value: fmt(balance), icon: Wallet, color: balance >= 0 ? 'text-emerald-600' : 'text-red-500', bg: balance >= 0 ? 'bg-emerald-50' : 'bg-red-50' },
    { title: 'Ingresos Pasivos', value: fmt(ingresosPasivos), icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {cards.map((c, i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{c.title}</CardTitle>
            <div className={`p-2 rounded-lg ${c.bg}`}>
              <c.icon className={`h-4 w-4 ${c.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg sm:text-xl font-bold truncate">{c.value}<span className="hidden sm:inline"> COP</span></div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};