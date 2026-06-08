import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useTransactions } from '@/hooks/useTransactions';
import { useFinances } from '@/hooks/useFinances';
import { useBanking } from '@/hooks/useBanking';
import { useSavings } from '@/hooks/useSavings';
import { SavingsBlock } from '@/components/dashboard/SavingsBlock';
import { DollarSign, Building2, Wallet, TrendingUp, PieChart, PiggyBank } from 'lucide-react';
import {
  LineChart, Line, PieChart as RechartsPie, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

const Dashboard = () => {
  const { transactions, loading: loadingTx } = useTransactions();
  const { records, loading: loadingFin } = useFinances();
  const { accounts, loading: loadingBank } = useBanking();
  const { records: savingsRecords, loading: loadingSavings } = useSavings();

  const loading = loadingTx || loadingFin || loadingBank || loadingSavings;

  // --- Patrimonio total ---
  const patrimonio = useMemo(() => {
    // Bancos COP
    const bancoCOP = accounts
      .filter(a => a.activa && a.moneda === 'COP')
      .reduce((s, a) => s + a.saldoActual, 0);

    // Bancos USD (convertir usando último precio del dólar conocido)
    const bancoUSD = accounts
      .filter(a => a.activa && a.moneda === 'USD')
      .reduce((s, a) => s + a.saldoActual, 0);

    // Último precio del dólar de transacciones
    const sortedTx = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
    const lastDollarPrice = sortedTx.length > 0 ? sortedTx[0].dollarPrice : 4200;

    // Inversiones USD netas
    const compras = transactions.filter(t => t.type === 'compra');
    const retiros = transactions.filter(t => t.type === 'retiro');
    const netUSD = compras.reduce((s, t) => s + t.amountUSD, 0) - retiros.reduce((s, t) => s + t.amountUSD, 0);

    // Finanzas personales balance
    const ingresos = records.filter(r => r.tipo === 'ingreso').reduce((s, r) => s + r.monto, 0);
    const gastos = records.filter(r => r.tipo === 'gasto').reduce((s, r) => s + r.monto, 0);
    const inversiones = records.filter(r => r.tipo === 'inversion').reduce((s, r) => s + r.monto, 0);
    const balanceFinanzas = ingresos - gastos - inversiones;

    const inversionesCOP = netUSD * lastDollarPrice;
    const bancoUSDenCOP = bancoUSD * lastDollarPrice;
    const totalAhorros = savingsRecords.reduce((s, r) => s + r.monto, 0);
    const total = bancoCOP + bancoUSDenCOP + inversionesCOP + balanceFinanzas + totalAhorros;

    return {
      bancoCOP,
      bancoUSD,
      bancoUSDenCOP,
      inversionesCOP,
      netUSD,
      lastDollarPrice,
      balanceFinanzas,
      totalAhorros,
      total,
    };
  }, [transactions, records, accounts, savingsRecords]);

  // --- Distribución para pie chart ---
  const distribution = useMemo(() => {
    const items = [];
    if (patrimonio.bancoCOP > 0) items.push({ name: 'Bancos COP', value: patrimonio.bancoCOP });
    if (patrimonio.bancoUSDenCOP > 0) items.push({ name: 'Bancos USD', value: patrimonio.bancoUSDenCOP });
    if (patrimonio.inversionesCOP > 0) items.push({ name: 'Inversiones USD', value: patrimonio.inversionesCOP });
    if (patrimonio.balanceFinanzas > 0) items.push({ name: 'Balance Finanzas', value: patrimonio.balanceFinanzas });
    if (patrimonio.totalAhorros > 0) items.push({ name: 'Ahorros', value: patrimonio.totalAhorros });
    return items;
  }, [patrimonio]);

  // --- Evolución mensual del patrimonio ---
  const monthlyEvolution = useMemo(() => {
    const monthMap = new Map<string, { bancos: number; inversiones: number; finanzas: number; ahorros: number }>();

    // Aggregate bank movements by month
    for (const acc of accounts.filter(a => a.activa)) {
      const now = new Date();
      const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      if (!monthMap.has(key)) monthMap.set(key, { bancos: 0, inversiones: 0, finanzas: 0, ahorros: 0 });
      const val = acc.moneda === 'USD' ? acc.saldoActual * patrimonio.lastDollarPrice : acc.saldoActual;
      monthMap.get(key)!.bancos += val;
    }

    // Aggregate transactions by month
    for (const tx of transactions) {
      const key = tx.date.substring(0, 7);
      if (!monthMap.has(key)) monthMap.set(key, { bancos: 0, inversiones: 0, finanzas: 0, ahorros: 0 });
      const amount = tx.amountUSD * tx.dollarPrice;
      monthMap.get(key)!.inversiones += tx.type === 'compra' ? amount : -amount;
    }

    // Aggregate finances by month
    for (const r of records) {
      const key = r.fecha.substring(0, 7);
      if (!monthMap.has(key)) monthMap.set(key, { bancos: 0, inversiones: 0, finanzas: 0, ahorros: 0 });
      const entry = monthMap.get(key)!;
      if (r.tipo === 'ingreso') entry.finanzas += r.monto;
      else entry.finanzas -= r.monto;
    }

    // Aggregate savings by month
    for (const r of savingsRecords) {
      const key = r.fecha.substring(0, 7);
      if (!monthMap.has(key)) monthMap.set(key, { bancos: 0, inversiones: 0, finanzas: 0, ahorros: 0 });
      monthMap.get(key)!.ahorros += r.monto;
    }

    const sorted = [...monthMap.entries()].sort((a, b) => a[0].localeCompare(b[0]));

    // Cumulative
    let cumBancos = 0, cumInv = 0, cumFin = 0, cumAhorros = 0;
    return sorted.map(([mes, data]) => {
      cumBancos = data.bancos || cumBancos; // banks is snapshot, not cumulative
      cumInv += data.inversiones;
      cumFin += data.finanzas;
      cumAhorros += data.ahorros;
      return {
        mes,
        Bancos: Math.round(cumBancos),
        Inversiones: Math.round(cumInv),
        Finanzas: Math.round(cumFin),
        Ahorros: Math.round(cumAhorros),
        Total: Math.round(cumBancos + cumInv + cumFin + cumAhorros),
      };
    });
  }, [transactions, records, accounts, savingsRecords, patrimonio.lastDollarPrice]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  const formatCOP = (v: number) => `$${v.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;

  return (
    <div className="p-2 sm:p-4 max-w-7xl mx-auto overflow-x-hidden w-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-1 flex items-center gap-2">
          <TrendingUp className="h-8 w-8 text-emerald-600" />
          Dashboard Financiero
        </h1>
        <p className="text-muted-foreground">Vista consolidada de tu patrimonio total</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Patrimonio Total</CardTitle>
            <div className="p-2 rounded-lg bg-emerald-50"><TrendingUp className="h-4 w-4 text-emerald-600" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(patrimonio.total)}</div>
            <p className="text-xs text-muted-foreground">Todos los activos en COP</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Cuentas Bancarias</CardTitle>
            <div className="p-2 rounded-lg bg-blue-50"><Building2 className="h-4 w-4 text-blue-600" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(patrimonio.bancoCOP + patrimonio.bancoUSDenCOP)}</div>
            <p className="text-xs text-muted-foreground">{accounts.filter(a => a.activa).length} cuentas activas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Inversiones USD</CardTitle>
            <div className="p-2 rounded-lg bg-green-50"><DollarSign className="h-4 w-4 text-green-600" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${patrimonio.netUSD.toFixed(2)} USD</div>
            <p className="text-xs text-muted-foreground">≈ {formatCOP(patrimonio.inversionesCOP)} COP</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Balance Finanzas</CardTitle>
            <div className="p-2 rounded-lg bg-purple-50"><Wallet className="h-4 w-4 text-purple-600" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(patrimonio.balanceFinanzas)}</div>
            <p className="text-xs text-muted-foreground">Ingresos - Gastos - Inversiones</p>
          </CardContent>
        </Card>
      </div>

      {/* Ahorros */}
      <SavingsBlock />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribución */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">📊 Distribución del Patrimonio</CardTitle>
            <CardDescription>Proporción de activos por categoría</CardDescription>
          </CardHeader>
          <CardContent>
            {distribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <RechartsPie>
                  <Pie
                    data={distribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {distribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatCOP(v)} />
                </RechartsPie>
              </ResponsiveContainer>
            ) : (
              <p className="text-center py-12 text-muted-foreground">Agrega datos para ver la distribución</p>
            )}
          </CardContent>
        </Card>

        {/* Evolución mensual */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">📈 Evolución del Patrimonio</CardTitle>
            <CardDescription>Crecimiento mensual por categoría</CardDescription>
          </CardHeader>
          <CardContent>
            {monthlyEvolution.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthlyEvolution} margin={{ left: -10, right: 10, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `$${(v / 1000000).toFixed(1)}M`} />
                  <Tooltip formatter={(v: number) => formatCOP(v)} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="Bancos" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Inversiones" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Finanzas" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Ahorros" stroke="#ec4899" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Total" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center py-12 text-muted-foreground">Agrega datos para ver la evolución</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
