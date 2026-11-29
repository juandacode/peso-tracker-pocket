export interface Transaction {
  id: string;
  date: string;
  description: string;
  type: 'compra' | 'retiro';
  amountUSD: number;
  dollarPrice: number;
  totalPesos: number;
}

export interface FinanceRecord {
  id: string;
  fecha: string;
  tipo: 'ingreso' | 'gasto' | 'inversion';
  categoria: string;
  descripcion: string;
  monto: number;
  esIngresoPasivo: boolean;
  clasificacionFiscal: string;
  esDeTerceros: boolean;
  retencion: number;
  soporteRef: string;
}

export const CATEGORIAS_INVERSION = [
  'Acciones',
  'Fondos',
  'CDT',
  'Cripto',
  'Finca raíz',
  'Otras inversiones',
] as const;

export const CATEGORIAS_INGRESO = [
  'Salario',
  'Freelance',
  'Arriendos',
  'Intereses CDT',
  'Inversiones',
  'Dividendos',
  'Otros ingresos',
] as const;

/** Categorías que cuentan como ingreso pasivo. Para sumar acciones más adelante, agrégalas aquí. */
export const CATEGORIAS_PASIVAS: readonly string[] = ['Arriendos', 'Intereses CDT'];

export const esCategoriaPasiva = (categoria: string) => CATEGORIAS_PASIVAS.includes(categoria);

export const CATEGORIAS_GASTO = [
  'Vivienda',
  'Alimentación',
  'Transporte',
  'Salud',
  'Entretenimiento',
  'Educación',
  'Servicios',
  'Otros gastos',
] as const;
