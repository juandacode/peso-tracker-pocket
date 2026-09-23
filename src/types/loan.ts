export interface Loan {
  id: string;
  fecha: string;
  prestatario: string;
  descripcion: string;
  monto: number;
  montoPagado: number;
  estado: 'pendiente' | 'pagado';
}

export const saldoPendiente = (loan: Loan) => Math.max(loan.monto - loan.montoPagado, 0);
