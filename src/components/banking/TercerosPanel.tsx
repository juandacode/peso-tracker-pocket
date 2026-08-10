import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BankAccount, BankMovement } from '@/types/banking';
import { BOLSILLOS_TERCEROS, ES_TERCEROS } from '@/types/fiscal';
import { Users } from 'lucide-react';

interface TercerosPanelProps {
  accounts: BankAccount[];
  movements: BankMovement[];
}

const formatCOP = (v: number) => `$${v.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;

export const TercerosPanel = ({ accounts, movements }: TercerosPanelProps) => {
  const bolsillos = useMemo(() => {
    return BOLSILLOS_TERCEROS.map(b => {
      const movs = movements.filter(m => m.clasificacion === b.value);
      const recibido = movs.filter(m => m.tipo === 'ingreso').reduce((s, m) => s + m.monto, 0);
      const entregado = movs.filter(m => m.tipo === 'egreso').reduce((s, m) => s + m.monto, 0);
      return { ...b, recibido, entregado, saldo: recibido - entregado, cantidad: movs.length };
    });
  }, [movements]);

  const totalPorEntregar = bolsillos.reduce((s, b) => s + b.saldo, 0);

  const porTitular = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of movements.filter(m => ES_TERCEROS(m.clasificacion))) {
      const key = m.titularTercero?.trim() || 'Sin titular';
      map.set(key, (map.get(key) ?? 0) + (m.tipo === 'ingreso' ? m.monto : -m.monto));
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [movements]);

  const ultimos = useMemo(
    () => movements.filter(m => ES_TERCEROS(m.clasificacion)).slice(0, 20),
    [movements],
  );

  const nombreCuenta = (id: string) => accounts.find(a => a.id === id)?.nombreBanco ?? '—';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {bolsillos.map(b => (
          <Card key={b.value}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{b.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCOP(b.saldo)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Recibido {formatCOP(b.recibido)} · Entregado {formatCOP(b.entregado)}
              </p>
              <p className="text-xs text-muted-foreground">{b.cantidad} movimientos</p>
            </CardContent>
          </Card>
        ))}
        <Card className="border-amber-300">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total por entregar</CardTitle>
            <Users className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{formatCOP(totalPorEntregar)}</div>
            <p className="text-xs text-muted-foreground mt-1">Está en el banco pero no es tu patrimonio</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Saldo por titular</CardTitle>
            <CardDescription>Cuánto le debes entregar a cada persona</CardDescription>
          </CardHeader>
          <CardContent>
            {porTitular.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">
                Aún no hay movimientos clasificados como terceros.
              </p>
            ) : (
              <div className="space-y-2">
                {porTitular.map(([titular, saldo]) => (
                  <div key={titular} className="flex items-center justify-between border-b border-border pb-2 last:border-0">
                    <span className="text-sm">{titular}</span>
                    <span className={`text-sm font-semibold ${saldo > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {formatCOP(saldo)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Últimos movimientos de terceros</CardTitle>
            <CardDescription>Recaudos y entregas registradas</CardDescription>
          </CardHeader>
          <CardContent>
            {ultimos.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">Sin movimientos por ahora.</p>
            ) : (
              <ScrollArea className="h-[280px] pr-3">
                <div className="space-y-2">
                  {ultimos.map(m => (
                    <div key={m.id} className="flex items-start justify-between gap-2 border-b border-border pb-2 last:border-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">{nombreCuenta(m.accountId)}</Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(m.fecha).toLocaleDateString('es-CO')}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {m.titularTercero?.trim() || 'Sin titular'}
                          {m.descripcion ? ` — ${m.descripcion}` : ''}
                        </p>
                      </div>
                      <span className={`text-sm font-semibold ${m.tipo === 'ingreso' ? 'text-amber-600' : 'text-emerald-600'}`}>
                        {m.tipo === 'ingreso' ? '+' : '-'}{formatCOP(m.monto)}
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cómo usar los bolsillos de terceros</CardTitle>
          <CardDescription>Para que Bancolombia cuadre sin mezclar tu plata</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>1. Registra <strong>todos</strong> los movimientos de tu cuenta de ahorros (débito), incluidos los que no son tuyos.</p>
          <p>2. Cuando entra plata ajena, clasifícala como <strong>Terceros — Arrendo inmobiliario</strong> o <strong>Terceros — Negocio</strong> y escribe el titular.</p>
          <p>3. Cuando la entregues, registra el <strong>egreso</strong> con la misma clasificación y titular: el bolsillo baja.</p>
          <p>4. El saldo del bolsillo es lo que aún debes entregar, y se resta de tu patrimonio en el Dashboard.</p>
          {BOLSILLOS_TERCEROS.map(b => (
            <p key={b.value} className="text-xs">
              <strong>{b.label}:</strong> {b.detail}
            </p>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};