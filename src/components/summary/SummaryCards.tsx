
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Transaction } from '@/pages/Index';
import { DollarSign, TrendingUp, Calculator, PiggyBank } from 'lucide-react';

interface SummaryCardsProps {
  transactions: Transaction[];
}

export const SummaryCards = ({ transactions }: SummaryCardsProps) => {
  // Calcular costo promedio del dólar (solo compras)
  const compras = transactions.filter(t => t.type === 'compra');
  const totalPesosCompras = compras.reduce((sum, t) => sum + t.totalPesos, 0);
  const totalUSDCompras = compras.reduce((sum, t) => sum + t.amountUSD, 0);
  const costoPromedioDolar = totalUSDCompras > 0 ? totalPesosCompras / totalUSDCompras : 0;

  // Calcular total invertido en USD
  const retiros = transactions.filter(t => t.type === 'retiro');
  const totalUSDRetiros = retiros.reduce((sum, t) => sum + t.amountUSD, 0);
  const totalInvertidoUSD = totalUSDCompras - totalUSDRetiros;

  // Calcular total invertido en pesos
  const totalPesosRetiros = retiros.reduce((sum, t) => sum + t.totalPesos, 0);
  const totalInvertidoPesos = totalPesosCompras - totalPesosRetiros;

  const cards = [
    {
      title: "Costo Promedio Dólar",
      value: costoPromedioDolar,
      format: (value: number) => `$${value.toFixed(2)} COP`,
      icon: Calculator,
      description: "Precio promedio pagado por USD",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Total Invertido USD",
      value: totalInvertidoUSD,
      format: (value: number) => `$${value.toFixed(2)}`,
      icon: DollarSign,
      description: "Compras menos retiros en USD",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Total Invertido Pesos",
      value: totalInvertidoPesos,
      format: (value: number) => `$${value.toLocaleString('es-CO', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
      })} COP`,
      icon: PiggyBank,
      description: "Compras menos retiros en pesos",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Total Transacciones",
      value: transactions.length,
      format: (value: number) => value.toString(),
      icon: TrendingUp,
      description: "Número de operaciones registradas",
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card key={index} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {card.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {card.format(card.value)}
              </div>
              <p className="text-xs text-gray-500">
                {card.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
