export type CorteRenta = 'inicial' | 'final';
export type NaturalezaRenta = 'activo' | 'pasivo';

export interface PatrimonioItem {
  id: string;
  anio: number;
  corte: CorteRenta;
  naturaleza: NaturalezaRenta;
  categoria: string;
  descripcion: string;
  moneda: 'COP' | 'USD';
  valorOrigen: number;
  tasaCambio: number | null;
  valorCop: number;
  origen: 'manual' | 'app';
  notas: string;
}

export interface RentaConfig {
  anio: number;
  trmCierre: number | null;
  notas: string;
}

export const CATEGORIAS_ACTIVO = [
  'Efectivo y bancos',
  'Inversiones (acciones/ETF)',
  'Criptoactivos',
  'Inventario de mercancía',
  'Cuentas por cobrar',
  'Vehículos',
  'Inmuebles',
  'Otros activos',
] as const;

export const CATEGORIAS_PASIVO = [
  'Recaudo de terceros por entregar',
  'Deudas bancarias / tarjetas',
  'Cuentas por pagar a proveedores',
  'Otras deudas',
] as const;

export const CORTE_LABEL: Record<CorteRenta, string> = {
  inicial: 'Enero 1',
  final: 'Diciembre 31',
};