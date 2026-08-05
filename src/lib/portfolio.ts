import { Position, TickerHolding } from '@/types/positions';
import { Transaction } from '@/pages/Index';

/** Dólares ingresados al módulo de inversiones (compras) menos retiros. */
export const usdIngresado = (transactions: Transaction[]) =>
  transactions.reduce(
    (acc, t) => acc + (t.type === 'compra' ? t.amountUSD : -t.amountUSD),
    0
  );

/** Dólares ya asignados a activos (compras de acciones menos ventas). */
export const usdAsignado = (positions: Position[]) =>
  positions.reduce((acc, p) => {
    const monto = p.totalUsd + p.comisionUsd;
    return p.tipo === 'compra' ? acc + monto : acc - (p.totalUsd - p.comisionUsd);
  }, 0);

/** Efectivo en USD disponible para invertir. */
export const usdDisponible = (transactions: Transaction[], positions: Position[]) =>
  usdIngresado(transactions) - usdAsignado(positions);

/** Costo promedio ponderado del dólar comprado (COP por USD). */
export const costoPromedioDolar = (transactions: Transaction[]) => {
  const compras = transactions.filter(t => t.type === 'compra');
  const usd = compras.reduce((a, t) => a + t.amountUSD, 0);
  const cop = compras.reduce((a, t) => a + t.totalPesos, 0);
  return usd > 0 ? cop / usd : 0;
};

/** Tenencias netas por ticker con costo fiscal acumulado. */
export const buildHoldings = (positions: Position[], year?: number | null): TickerHolding[] => {
  const map: Record<string, TickerHolding> = {};

  positions.forEach(p => {
    if (year && new Date(p.fecha).getFullYear() !== year) return;
    const key = p.ticker;
    if (!map[key]) {
      map[key] = {
        ticker: key,
        nombre: p.nombre,
        acciones: 0,
        costoUsd: 0,
        costoCop: 0,
        operaciones: 0,
        precioPromedioUsd: 0,
      };
    }
    const h = map[key];
    if (p.nombre && !h.nombre) h.nombre = p.nombre;
    const signo = p.tipo === 'compra' ? 1 : -1;
    h.acciones += signo * p.acciones;
    h.costoUsd += signo * (p.totalUsd + (p.tipo === 'compra' ? p.comisionUsd : 0));
    h.costoCop += signo * (p.totalCop ?? 0);
    h.operaciones += 1;
  });

  return Object.values(map)
    .map(h => ({
      ...h,
      precioPromedioUsd: h.acciones > 0 ? h.costoUsd / h.acciones : 0,
    }))
    .sort((a, b) => b.costoUsd - a.costoUsd);
};