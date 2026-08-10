export type ClasificacionFiscal =
  | 'no_definido'
  | 'gravado'
  | 'exento'
  | 'no_constitutivo'
  | 'deducible'
  | 'no_deducible'
  | 'terceros';

export interface FiscalOption {
  value: ClasificacionFiscal;
  label: string;
  short: string;
  detail: string;
  ejemplo: string;
  aplicaA: 'ingreso' | 'gasto' | 'ambos';
}

export const CLASIFICACIONES_FISCALES: FiscalOption[] = [
  {
    value: 'no_definido',
    label: 'Sin clasificar',
    short: 'Aún no sé cómo clasificarlo.',
    detail:
      'Úsalo cuando tengas dudas. Podrás volver y clasificarlo después, antes de declarar renta.',
    ejemplo: 'Un movimiento que necesitas revisar con tu contador.',
    aplicaA: 'ambos',
  },
  {
    value: 'gravado',
    label: 'Ingreso gravado',
    short: 'Ingreso que SÍ paga impuesto.',
    detail:
      'Es la regla general: casi todo ingreso que aumenta tu patrimonio es gravado. Entra a la base sobre la que la DIAN calcula el impuesto (después de restar deducciones y rentas exentas).',
    ejemplo: 'Salario, honorarios, ventas de tus productos por internet, arriendos.',
    aplicaA: 'ingreso',
  },
  {
    value: 'exento',
    label: 'Renta exenta',
    short: 'Ingreso gravado, pero la ley lo libera de impuesto.',
    detail:
      'Sí se declara y suma al total, pero la ley permite restarlo para no pagar impuesto sobre él. Tiene topes (en general el 25% de la renta laboral y límites en UVT).',
    ejemplo: '25% de renta exenta laboral, cesantías (con condiciones), algunos aportes voluntarios.',
    aplicaA: 'ingreso',
  },
  {
    value: 'no_constitutivo',
    label: 'No constitutivo de renta',
    short: 'Dinero que entra pero NO se considera renta.',
    detail:
      'La ley dice que no es ingreso para efectos fiscales: se declara informativamente y se resta antes de calcular el impuesto. No es lo mismo que exento: aquí ni siquiera cuenta como renta.',
    ejemplo:
      'Aportes obligatorios a salud y pensión, algunos dividendos, indemnizaciones por daño emergente.',
    aplicaA: 'ingreso',
  },
  {
    value: 'deducible',
    label: 'Gasto deducible / costo',
    short: 'Gasto que puedes restar de tus ingresos.',
    detail:
      'Gastos con relación de causalidad con tu actividad productora de renta y con soporte válido (factura electrónica a tu nombre/NIT). También cuentan algunas deducciones personales: intereses de vivienda, medicina prepagada, dependientes.',
    ejemplo: 'Fletes de tus ventas, mercancía comprada, comisiones de la pasarela de pago.',
    aplicaA: 'gasto',
  },
  {
    value: 'no_deducible',
    label: 'Gasto personal (no deducible)',
    short: 'Gasto tuyo que no baja el impuesto.',
    detail:
      'Gastos de vida personal o sin soporte válido. Se registran para tu control, pero no se restan en la declaración.',
    ejemplo: 'Mercado, restaurantes, entretenimiento, ropa.',
    aplicaA: 'gasto',
  },
  {
    value: 'terceros',
    label: 'Dinero de terceros',
    short: 'Entra o sale pero no es tuyo.',
    detail:
      'Plata que solo pasa por tu cuenta y luego entregas. No es ingreso ni gasto tuyo, pero debe quedar registrada para que el saldo del banco cuadre. Guarda siempre evidencia de la entrega.',
    ejemplo: 'Recaudo que luego giras a un proveedor o socio.',
    aplicaA: 'ambos',
  },
];

export const getFiscal = (value?: string | null) =>
  CLASIFICACIONES_FISCALES.find(c => c.value === value) ?? CLASIFICACIONES_FISCALES[0];

export const opcionesPara = (tipo: 'ingreso' | 'gasto') =>
  CLASIFICACIONES_FISCALES.filter(c => c.aplicaA === tipo || c.aplicaA === 'ambos');

export type ClasificacionMovimiento =
  | 'ingreso_propio'
  | 'terceros'
  | 'terceros_arriendo'
  | 'terceros_negocio'
  | 'gasto_negocio'
  | 'personal'
  | 'traslado'
  | 'pago_tarjeta'
  | 'gasto_tarjeta';

export const CLASIFICACIONES_MOVIMIENTO: {
  value: ClasificacionMovimiento;
  label: string;
  detail: string;
}[] = [
  { value: 'ingreso_propio', label: 'Ingreso propio', detail: 'Venta o pago de cliente que sí es tuyo.' },
  { value: 'terceros_arriendo', label: 'Terceros — Arrendo inmobiliario', detail: 'Recaudo de arriendos que luego entregas al propietario. No es tuyo.' },
  { value: 'terceros_negocio', label: 'Terceros — Negocio', detail: 'Plata del negocio que se reparte o se gira a socios/proveedores. No es tuya.' },
  { value: 'terceros', label: 'Terceros — Otros', detail: 'Entra o sale plata que no es tuya y luego entregas.' },
  { value: 'gasto_negocio', label: 'Gasto / costo del negocio', detail: 'Fletes, mercancía, comisiones. Requiere soporte.' },
  { value: 'personal', label: 'Gasto personal', detail: 'Consumo propio, no deducible.' },
  { value: 'traslado', label: 'Traslado interno', detail: 'Movimiento entre tus propias cuentas o a inversiones. No es ingreso ni gasto.' },
  { value: 'pago_tarjeta', label: 'Pago de tarjeta de crédito', detail: 'Sale del banco y abona la deuda de la tarjeta.' },
  { value: 'gasto_tarjeta', label: 'Compra con tarjeta', detail: 'Consumo cargado a la tarjeta: aumenta la deuda.' },
];

export const getClasifMov = (value?: string | null) =>
  CLASIFICACIONES_MOVIMIENTO.find(c => c.value === value) ?? CLASIFICACIONES_MOVIMIENTO[0];

/** "Bolsillos" de dinero que no es tuyo: viven dentro del saldo del banco pero NO son patrimonio. */
export const BOLSILLOS_TERCEROS: { value: ClasificacionMovimiento; label: string; detail: string }[] = [
  {
    value: 'terceros_arriendo',
    label: 'Arrendo inmobiliario',
    detail: 'Cánones recaudados que debes entregar al propietario (menos tu comisión, que sí es ingreso propio).',
  },
  {
    value: 'terceros_negocio',
    label: 'Negocio',
    detail: 'Recaudos del negocio que se reparten o se giran a socios y proveedores.',
  },
  {
    value: 'terceros',
    label: 'Otros terceros',
    detail: 'Cualquier otro dinero que solo pasa por tu cuenta.',
  },
];

export const ES_TERCEROS = (clasificacion?: string | null) =>
  clasificacion === 'terceros' || clasificacion === 'terceros_arriendo' || clasificacion === 'terceros_negocio';