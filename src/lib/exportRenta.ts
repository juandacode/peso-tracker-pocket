import * as XLSX from 'xlsx';
import { FinanceRecord } from '@/types/finance';
import { PatrimonioItem, CORTE_LABEL } from '@/types/renta';
import { getFiscal } from '@/types/fiscal';

const sheet = (wb: XLSX.WorkBook, name: string, rows: any[], widths: number[]) => {
  const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Nota: 'Sin registros' }]);
  ws['!cols'] = widths.map((w) => ({ wch: w }));
  XLSX.utils.book_append_sheet(wb, ws, name);
};

/** Filas del año, sin dinero de terceros (no es ingreso ni gasto propio). */
export const rentaRecords = (records: FinanceRecord[], anio: number) =>
  records.filter((r) => r.fecha?.startsWith(String(anio)) && !r.esDeTerceros && r.tipo !== 'inversion');

export const exportRentaAnual = (anio: number, items: PatrimonioItem[], records: FinanceRecord[], trm: number | null) => {
  const wb = XLSX.utils.book_new();
  const delAnio = rentaRecords(records, anio);
  const ingresos = delAnio.filter((r) => r.tipo === 'ingreso');
  const gastos = delAnio.filter((r) => r.tipo === 'gasto');

  const pat = items.map((i) => ({
    Corte: CORTE_LABEL[i.corte],
    Naturaleza: i.naturaleza === 'activo' ? 'Activo' : 'Pasivo',
    Categoría: i.categoria,
    Descripción: i.descripcion,
    Moneda: i.moneda,
    'Valor origen': i.valorOrigen,
    TRM: i.tasaCambio ?? '',
    'Valor COP': i.valorCop,
    Notas: i.notas,
  }));
  const ing = ingresos.map((r) => ({
    Fecha: r.fecha,
    Categoría: r.categoria,
    'Clasificación fiscal': getFiscal(r.clasificacionFiscal).label,
    Pasivo: r.esIngresoPasivo ? 'Sí' : 'No',
    Descripción: r.descripcion,
    Monto: r.monto,
    Retención: r.retencion ?? 0,
    Soporte: r.soporteRef ?? '',
  }));
  const gas = gastos.map((r) => ({
    Fecha: r.fecha,
    Categoría: r.categoria,
    'Clasificación fiscal': getFiscal(r.clasificacionFiscal).label,
    Descripción: r.descripcion,
    Monto: r.monto,
    Soporte: r.soporteRef ?? '',
  }));

  const nI = ing.length + 1, nG = gas.length + 1, nP = pat.length + 1;
  const sumIf = (sh: string, col: string, crit: string, val: string, n: number) =>
    `SUMIFS('${sh}'!${val}2:${val}${n},'${sh}'!${col}2:${col}${n},"${crit}")`;
  const pf = (corte: string, nat: string) =>
    ({ f: `SUMIFS(Patrimonio!H2:H${nP},Patrimonio!A2:A${nP},"${corte}",Patrimonio!B2:B${nP},"${nat}")` });
  const ini = CORTE_LABEL.inicial, fin = CORTE_LABEL.final;
  const lab = (v: string) => getFiscal(v).label;

  const resumen: any[][] = [
    [`Resumen renta ${anio}`, ''],
    ['TRM de cierre', trm ?? 'Sin registrar'],
    ['Valores en COP. Excluye dinero de terceros.', ''],
    [],
    ['PATRIMONIO', ''],
    [`Activos ${ini}`, pf(ini, 'Activo')],
    [`Pasivos ${ini}`, pf(ini, 'Pasivo')],
    [`Patrimonio líquido ${ini}`, { f: 'B6-B7' }],
    [`Activos ${fin}`, pf(fin, 'Activo')],
    [`Pasivos ${fin}`, pf(fin, 'Pasivo')],
    [`Patrimonio líquido ${fin}`, { f: 'B9-B10' }],
    ['Variación patrimonial', { f: 'B11-B8' }],
    [],
    ['INGRESOS', ''],
    ['Ingresos brutos', { f: `SUM(Ingresos!F2:F${nI})` }],
    [lab('gravado'), { f: sumIf('Ingresos', 'C', lab('gravado'), 'F', nI) }],
    [lab('exento'), { f: sumIf('Ingresos', 'C', lab('exento'), 'F', nI) }],
    [lab('no_constitutivo'), { f: sumIf('Ingresos', 'C', lab('no_constitutivo'), 'F', nI) }],
    [lab('no_definido'), { f: sumIf('Ingresos', 'C', lab('no_definido'), 'F', nI) }],
    ['Retenciones en la fuente', { f: `SUM(Ingresos!G2:G${nI})` }],
    [],
    ['COSTOS Y GASTOS', ''],
    ['Gastos totales', { f: `SUM(Gastos!E2:E${nG})` }],
    [lab('deducible'), { f: sumIf('Gastos', 'C', lab('deducible'), 'E', nG) }],
    [lab('no_deducible'), { f: sumIf('Gastos', 'C', lab('no_deducible'), 'E', nG) }],
    [lab('no_definido'), { f: sumIf('Gastos', 'C', lab('no_definido'), 'E', nG) }],
    [],
    ['CRUCE', ''],
    ['Capacidad de ahorro (ingresos − gastos)', { f: 'B15-B23' }],
    ['Diferencia por justificar (variación − ahorro)', { f: 'B12-B29' }],
    [],
    ['Borrador de apoyo. Revísalo con tu contador antes de declarar.', ''],
  ];
  const ws = XLSX.utils.aoa_to_sheet(resumen);
  ws['!cols'] = [{ wch: 46 }, { wch: 20 }];
  for (let r = 5; r < resumen.length; r++) {
    const c = ws[XLSX.utils.encode_cell({ r, c: 1 })];
    if (c && c.f) { c.t = 'n'; c.z = '#,##0;(#,##0);-'; }
  }
  XLSX.utils.book_append_sheet(wb, ws, 'Resumen');
  sheet(wb, 'Patrimonio', pat, [14, 10, 28, 32, 8, 14, 10, 16, 30]);
  sheet(wb, 'Ingresos', ing, [12, 18, 24, 8, 32, 14, 12, 16]);
  sheet(wb, 'Gastos', gas, [12, 18, 24, 32, 14, 16]);
  XLSX.writeFile(wb, `renta_${anio}.xlsx`);
};
