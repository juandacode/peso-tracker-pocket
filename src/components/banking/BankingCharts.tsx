import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BankAccount, BankMovement } from '@/types/banking';
import { useTransactions } from '@/hooks/useTransactions';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

interface BankingChartsProps {
  accounts: BankAccount[];
  movements: BankMovement[];
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export const BankingCharts = ({ accounts, movements }: BankingChartsProps) => {
  const { transactions } = useTransactions();

  // Tasa de cambio USD→COP (último precio de transacciones, fallback 4200)
  const lastDollarPrice = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
    return sorted.length > 0 ? sorted[0].dollarPrice : 4200;
  }, [transactions]);

  // Pie chart: saldo por banco (USD convertido a COP para comparar)
  const balanceByBank = useMemo(() => {
    return accounts
      .filter(a => a.activa)
      .map(a => ({
        name: `${a.nombreBanco} (${a.moneda})`,
        value: a.moneda === 'USD' ? a.saldoActual * lastDollarPrice : a.saldoActual,
        saldoOriginal: a.saldoActual,
        moneda: a.moneda,
      }));
  }, [accounts, lastDollarPrice]);

  // Line chart: evolución de saldos por banco (basado en movimientos)
  const balanceEvolution = useMemo(() => {
    if (movements.length === 0) return [];

    const sortedMovs = [...movements].sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

    // Group by month
    const monthMap = new Map<string, Record<string, number>>();
    const accountNames = new Map<string, string>();

    // Track running balances per account
    const runningBalances = new Map<string, number>();

    // Initialize with first movement's implied starting balance
    for (const mov of sortedMovs) {
      const account = accounts.find(a => a.id === mov.accountId);
      if (!account) continue;

      const key = `${account.nombreBanco} (${account.moneda})`;
      accountNames.set(mov.accountId, key);

      if (!runningBalances.has(mov.accountId) && mov.saldoPosterior !== null) {
        // Derive starting balance from first movement
        const startBal = mov.tipo === 'ingreso'
          ? mov.saldoPosterior - mov.monto
          : mov.saldoPosterior + mov.monto;
        runningBalances.set(mov.accountId, startBal);
      }
    }

    for (const mov of sortedMovs) {
      const monthKey = mov.fecha.substring(0, 7); // YYYY-MM
      const accName = accountNames.get(mov.accountId);
      if (!accName) continue;

      if (mov.saldoPosterior !== null) {
        runningBalances.set(mov.accountId, mov.saldoPosterior);
      }

      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, {});
      }
      const entry = monthMap.get(monthKey)!;
      entry[accName] = runningBalances.get(mov.accountId) || 0;
    }

    // Fill forward balances
    const allNames = [...new Set(accountNames.values())];
    const months = [...monthMap.keys()].sort();
    const result: any[] = [];
    const lastKnown: Record<string, number> = {};

    for (const month of months) {
      const entry: any = { mes: month };
      const data = monthMap.get(month)!;
      for (const name of allNames) {
        if (data[name] !== undefined) lastKnown[name] = data[name];
        entry[name] = lastKnown[name] || 0;
      }
      result.push(entry);
    }

    return result;
  }, [movements, accounts]);

  const accountKeys = useMemo(() => {
    const names = new Set<string>();
    for (const a of accounts) {
      if (a.activa) names.add(`${a.nombreBanco} (${a.moneda})`);
    }
    return [...names];
  }, [accounts]);

  // Bar chart: ingresos vs egresos por banco
  const movementsByBank = useMemo(() => {
    const map = new Map<string, { ingresos: number; egresos: number }>();
    for (const mov of movements) {
      const account = accounts.find(a => a.id === mov.accountId);
      if (!account) continue;
      const key = `${account.nombreBanco} (${account.moneda})`;
      if (!map.has(key)) map.set(key, { ingresos: 0, egresos: 0 });
      const entry = map.get(key)!;
      if (mov.tipo === 'ingreso') entry.ingresos += mov.monto;
      else entry.egresos += mov.monto;
    }
    return [...map.entries()].map(([name, data]) => ({ name, ...data }));
  }, [movements, accounts]);

  // Line chart: movimientos netos mensuales por cuenta (plano cartesiano)
  const { monthlyMovements, monthlyAccountKeys } = useMemo(() => {
    if (movements.length === 0) return { monthlyMovements: [] as any[], monthlyAccountKeys: [] as string[] };

    const accNameMap = new Map<string, string>();
    for (const a of accounts) {
      accNameMap.set(a.id, `${a.nombreBanco} (${a.moneda})`);
    }

    const monthData = new Map<string, Record<string, number>>();
    for (const mov of movements) {
      const name = accNameMap.get(mov.accountId);
      if (!name) continue;
      const monthKey = mov.fecha.substring(0, 7);
      if (!monthData.has(monthKey)) monthData.set(monthKey, {});
      const entry = monthData.get(monthKey)!;
      const amount = mov.tipo === 'ingreso' ? mov.monto : -mov.monto;
      entry[name] = (entry[name] || 0) + amount;
    }

    const allNames = [...new Set(accNameMap.values())];
    const months = [...monthData.keys()].sort();
    const result = months.map(mes => {
      const row: any = { mes };
      const data = monthData.get(mes)!;
      for (const name of allNames) {
        row[name] = data[name] || 0;
      }
      return row;
    });

    return { monthlyMovements: result, monthlyAccountKeys: allNames };
  }, [movements, accounts]);

  if (accounts.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Agrega cuentas y movimientos para ver gráficos</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Distribución de saldos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">📊 Distribución de Saldos</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={balanceByBank}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {balanceByBank.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: number, _n, item: any) => {
                  const m = item?.payload?.moneda;
                  const orig = item?.payload?.saldoOriginal ?? v;
                  if (m === 'USD') {
                    return [`US$${orig.toLocaleString('es-CO', { minimumFractionDigits: 2 })} (≈ $${Math.round(v).toLocaleString('es-CO')} COP)`, 'Saldo'];
                  }
                  return [`$${v.toLocaleString('es-CO', { minimumFractionDigits: 2 })} COP`, 'Saldo'];
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Evolución de saldos */}
      {balanceEvolution.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">📈 Evolución de Saldos por Banco</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={balanceEvolution} margin={{ left: -10, right: 10, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => `$${v.toLocaleString('es-CO', { minimumFractionDigits: 2 })}`} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {accountKeys.map((key, i) => (
                  <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Ingresos vs Egresos por banco */}
      {movementsByBank.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">💰 Ingresos vs Egresos por Banco</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={movementsByBank} margin={{ left: -10, right: 10, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => `$${v.toLocaleString('es-CO', { minimumFractionDigits: 2 })}`} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="ingresos" fill="#10b981" name="Ingresos" />
                <Bar dataKey="egresos" fill="#ef4444" name="Egresos" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Movimientos mensuales comparativos - Plano cartesiano */}
      {monthlyMovements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">📉 Movimientos Mensuales por Cuenta</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={monthlyMovements} margin={{ left: -10, right: 10, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => `$${v.toLocaleString('es-CO', { minimumFractionDigits: 2 })}`} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {monthlyAccountKeys.map((key, i) => (
                  <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 3 }} connectNulls />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
