import { addMonths, format, parseISO, startOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { FinanceRecord } from '@/types/finance';

export interface MonthPoint {
  key: string;
  label: string;
  ingresos: number;
  gastos: number;
  pasivos: number;
  gastosProm: number;
  pasivosProm: number;
  cobertura: number; // % de gastos cubiertos por ingresos pasivos
}

/** Serie mensual continua (rellena meses vacíos) con promedio móvil. Excluye dinero de terceros. */
export const buildIndependenceSeries = (records: FinanceRecord[], window = 3): MonthPoint[] => {
  const own = records.filter(r => !r.esDeTerceros && (r.tipo === 'ingreso' || r.tipo === 'gasto'));
  if (own.length === 0) return [];

  const map = new Map<string, { ingresos: number; gastos: number; pasivos: number }>();
  let min: Date | null = null;
  let max: Date | null = null;

  own.forEach(r => {
    const d = startOfMonth(parseISO(r.fecha));
    if (!min || d < min) min = d;
    if (!max || d > max) max = d;
    const key = format(d, 'yyyy-MM');
    const m = map.get(key) ?? { ingresos: 0, gastos: 0, pasivos: 0 };
    if (r.tipo === 'ingreso') {
      m.ingresos += r.monto;
      if (r.esIngresoPasivo) m.pasivos += r.monto;
    } else {
      m.gastos += r.monto;
    }
    map.set(key, m);
  });

  const months: MonthPoint[] = [];
  for (let d = min as Date; d <= (max as Date); d = addMonths(d, 1)) {
    const key = format(d, 'yyyy-MM');
    const m = map.get(key) ?? { ingresos: 0, gastos: 0, pasivos: 0 };
    months.push({
      key,
      label: format(d, 'MMM yy', { locale: es }),
      ...m,
      gastosProm: 0,
      pasivosProm: 0,
      cobertura: 0,
    });
  }

  months.forEach((p, i) => {
    const slice = months.slice(Math.max(0, i - window + 1), i + 1);
    p.gastosProm = Math.round(slice.reduce((s, x) => s + x.gastos, 0) / slice.length);
    p.pasivosProm = Math.round(slice.reduce((s, x) => s + x.pasivos, 0) / slice.length);
    p.cobertura = p.gastosProm > 0 ? (p.pasivosProm / p.gastosProm) * 100 : 0;
  });

  return months;
};

/** Meses estimados para cruzar, según la tendencia de los últimos 6 meses. null = sin tendencia positiva. */
export const mesesParaCruce = (series: MonthPoint[]): number | null => {
  if (series.length === 0) return null;
  const last = series[series.length - 1];
  const gap = last.gastosProm - last.pasivosProm;
  if (gap <= 0) return 0;

  const pts = series.slice(-6).map((p, i) => ({ x: i, y: p.pasivosProm }));
  if (pts.length < 3) return null;
  const n = pts.length;
  const sx = pts.reduce((s, p) => s + p.x, 0);
  const sy = pts.reduce((s, p) => s + p.y, 0);
  const sxy = pts.reduce((s, p) => s + p.x * p.y, 0);
  const sxx = pts.reduce((s, p) => s + p.x * p.x, 0);
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1);
  return slope > 0 ? Math.ceil(gap / slope) : null;
};
