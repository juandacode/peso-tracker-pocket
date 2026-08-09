export interface BankAccount {
  id: string;
  nombreBanco: string;
  tipoCuenta: string;
  moneda: 'USD' | 'COP';
  saldoActual: number;
  descripcion: string;
  activa: boolean;
  esPasivo: boolean;
  esTarjetaCredito: boolean;
  cupoTotal: number | null;
  cuentaPagoId: string | null;
}

export interface BankMovement {
  id: string;
  accountId: string;
  fecha: string;
  tipo: 'ingreso' | 'egreso';
  monto: number;
  descripcion: string;
  saldoPosterior: number | null;
  clasificacion: string;
  esConciliado: boolean;
  soporteRef: string;
  titularTercero: string;
}

export const BANCOS_COLOMBIA = [
  'Bancolombia',
  'Davivienda',
  'Nequi',
  'Nu Colombia',
  'Binance',
  'Banco Popular',
  'Otro',
] as const;

export const TIPOS_CUENTA = [
  'Ahorros',
  'Corriente',
  'Digital',
  'Tarjeta de Crédito',
] as const;
