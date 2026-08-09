import * as XLSX from 'xlsx';
import { BankAccount, BankMovement } from '@/types/banking';
import { FinanceRecord } from '@/types/finance';
import { getClasifMov, getFiscal } from '@/types/fiscal';

const download = (wb: XLSX.WorkBook, filename: string) => {
  XLSX.writeFile(wb, filename);
};

const addSheet = (wb: XLSX.WorkBook, name: string, rows: any[]) => {
  const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{}]);
  XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
};

export const movementRows = (movements: BankMovement[], accounts: BankAccount[]) =>
  movements.map(m => {
    const acc = accounts.find(a => a.id === m.accountId);
    return {
      Fecha: m.fecha,
      Cuenta: acc ? `${acc.nombreBanco} (${acc.tipoCuenta})` : '—',
      Moneda: acc?.moneda ?? '',
      Tipo: m.tipo === 'ingreso' ? 'Ingreso' : 'Egreso',
      Clasificación: getClasifMov(m.clasificacion).label,
      Descripción: m.descripcion,
      Monto: m.monto,
      'Saldo posterior': m.saldoPosterior ?? '',
      Soporte: m.soporteRef ?? '',
      'Titular tercero': m.titularTercero ?? '',
      Conciliado: m.esConciliado ? 'Sí' : 'No',
    };
  });

export const exportMovementsExcel = (movements: BankMovement[], accounts: BankAccount[]) => {
  const wb = XLSX.utils.book_new();
  addSheet(wb, 'Movimientos', movementRows(movements, accounts));
  addSheet(
    wb,
    'Cuentas',
    accounts.map(a => ({
      Banco: a.nombreBanco,
      Tipo: a.esTarjetaCredito ? 'Tarjeta de crédito' : a.tipoCuenta,
      Moneda: a.moneda,
      Saldo: a.saldoActual,
      'Cupo total': a.cupoTotal ?? '',
      'Dinero de terceros': a.esPasivo ? 'Sí' : 'No',
      Activa: a.activa ? 'Sí' : 'No',
      Descripción: a.descripcion,
    })),
  );
  download(wb, `movimientos_bancarios_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const financeRows = (records: FinanceRecord[]) =>
  records.map(r => ({
    Fecha: r.fecha,
    Tipo: r.esIngresoPasivo ? 'Ingreso pasivo' : r.tipo === 'ingreso' ? 'Ingreso' : 'Gasto',
    Categoría: r.categoria,
    'Clasificación fiscal': getFiscal(r.clasificacionFiscal).label,
    'Dinero de terceros': r.esDeTerceros ? 'Sí' : 'No',
    Descripción: r.descripcion,
    Monto: r.monto,
    Retención: r.retencion ?? 0,
    Soporte: r.soporteRef ?? '',
  }));

interface FullExport {
  accounts: BankAccount[];
  movements: BankMovement[];
  finances: FinanceRecord[];
  transactions?: any[];
  positions?: any[];
  patrimonio?: any[];
  savings?: any[];
}

export const exportFullExcel = (data: FullExport) => {
  const wb = XLSX.utils.book_new();
  addSheet(wb, 'Movimientos', movementRows(data.movements, data.accounts));
  addSheet(
    wb,
    'Cuentas',
    data.accounts.map(a => ({
      Banco: a.nombreBanco,
      Tipo: a.esTarjetaCredito ? 'Tarjeta de crédito' : a.tipoCuenta,
      Moneda: a.moneda,
      Saldo: a.saldoActual,
      'Dinero de terceros': a.esPasivo ? 'Sí' : 'No',
    })),
  );
  addSheet(wb, 'Ingresos y Gastos', financeRows(data.finances));
  if (data.transactions?.length) {
    addSheet(
      wb,
      'Compras USD',
      data.transactions.map((t: any) => ({
        Fecha: t.date,
        Tipo: t.type,
        Ticker: t.ticker || '',
        'Monto USD': t.amountUSD,
        'Precio dólar': t.dollarPrice,
        'Total COP': t.totalPesos,
        Descripción: t.description,
      })),
    );
  }
  if (data.positions?.length) {
    addSheet(
      wb,
      'Portafolio',
      data.positions.map((p: any) => ({
        Fecha: p.fecha,
        Ticker: p.ticker,
        Nombre: p.nombre,
        Tipo: p.tipo,
        Acciones: p.acciones,
        'Precio USD': p.precioAccionUsd,
        'Total USD': p.totalUsd,
        'Comisión USD': p.comisionUsd,
        'Tasa COP': p.tasaCop,
        'Total COP': p.totalCop,
      })),
    );
  }
  if (data.patrimonio?.length) {
    addSheet(
      wb,
      'Patrimonio',
      data.patrimonio.map((p: any) => ({
        Año: p.anio,
        Corte: p.corte,
        Naturaleza: p.naturaleza,
        Categoría: p.categoria,
        Descripción: p.descripcion,
        Moneda: p.moneda,
        'Valor origen': p.valorOrigen,
        'Tasa cambio': p.tasaCambio,
        'Valor COP': p.valorCop,
      })),
    );
  }
  if (data.savings?.length) {
    addSheet(
      wb,
      'Ahorros',
      data.savings.map((s: any) => ({ Fecha: s.fecha, Monto: s.monto, Descripción: s.descripcion })),
    );
  }
  download(wb, `control_financiero_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportFullJson = (data: FullExport) => {
  const payload = {
    version: '2.0',
    exportDate: new Date().toISOString(),
    ...data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `backup_completo_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};