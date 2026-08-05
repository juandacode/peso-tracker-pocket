export type PositionType = 'compra' | 'venta';

export interface Position {
  id: string;
  fecha: string;
  ticker: string;
  nombre: string;
  tipo: PositionType;
  acciones: number;
  precioAccionUsd: number;
  totalUsd: number;
  comisionUsd: number;
  tasaCop: number | null;
  totalCop: number | null;
  notas: string;
}

export type PositionInput = Omit<Position, 'id'>;

export interface TickerHolding {
  ticker: string;
  nombre: string;
  acciones: number;
  costoUsd: number;
  costoCop: number;
  operaciones: number;
  precioPromedioUsd: number;
}