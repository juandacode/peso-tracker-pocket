import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { CLASIFICACIONES_FISCALES, CLASIFICACIONES_MOVIMIENTO } from '@/types/fiscal';

const Guia = () => (
  <div className="p-2 sm:p-4 max-w-4xl mx-auto w-full">
    <div className="mb-6">
      <h1 className="text-3xl font-bold mb-1">📘 Guía Fiscal</h1>
      <p className="text-muted-foreground">
        Qué significa cada clasificación y cómo registrar cada caso sin enredarte.
      </p>
    </div>

    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Clasificación fiscal de ingresos y gastos</CardTitle>
        <CardDescription>Lo mínimo que necesitas entender para declarar bien</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {CLASIFICACIONES_FISCALES.filter(c => c.value !== 'no_definido').map(c => (
            <AccordionItem key={c.value} value={c.value}>
              <AccordionTrigger className="text-left">
                <span className="flex items-center gap-2">
                  {c.label}
                  <Badge variant="outline" className="text-xs font-normal">
                    {c.aplicaA === 'ambos' ? 'ingreso/gasto' : c.aplicaA}
                  </Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-2 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">{c.short}</p>
                <p>{c.detail}</p>
                <p className="text-xs">
                  <strong>Ejemplos:</strong> {c.ejemplo}
                </p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>

    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Cómo clasificar cada movimiento del banco</CardTitle>
        <CardDescription>
          Regla de oro: todo movimiento de Bancolombia debe quedar registrado y clasificado.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {CLASIFICACIONES_MOVIMIENTO.map(c => (
          <div key={c.value} className="border-l-2 border-primary/40 pl-3">
            <p className="font-medium">{c.label}</p>
            <p className="text-muted-foreground text-xs">{c.detail}</p>
          </div>
        ))}
        <p className="text-xs text-muted-foreground pt-2 border-t">
          El saldo de la cuenta siempre debe coincidir con el extracto. Si hay plata que no es tuya,
          clasifícala como <strong>Dinero de terceros</strong>: sigue sumando al saldo del banco, pero
          no cuenta como tu ingreso ni como tu patrimonio.
        </p>
      </CardContent>
    </Card>

    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Tarjeta de crédito: cómo manejarla</CardTitle>
        <CardDescription>La tarjeta no es un gasto, es una deuda</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p>
          <strong className="text-foreground">1. Crea la tarjeta como cuenta.</strong> En Cuentas
          Bancarias marca la opción “Es tarjeta de crédito”. Su saldo representa la{' '}
          <strong>deuda actual</strong> (cuánto debes), no dinero disponible. La app la resta del
          patrimonio.
        </p>
        <p>
          <strong className="text-foreground">2. Cuando compras con la tarjeta</strong> registras un
          movimiento tipo <em>Compra con tarjeta</em>: aumenta la deuda. Ahí es donde va el gasto
          real (con su clasificación fiscal y su soporte).
        </p>
        <p>
          <strong className="text-foreground">3. Cuando pagas la tarjeta desde un banco</strong> usa
          la pestaña “Tarjetas” → Pago de tarjeta. Eso crea dos movimientos vinculados: un egreso en
          el banco y un abono que baja la deuda de la tarjeta.
        </p>
        <p className="text-xs pt-2 border-t">
          Importante: el <strong>pago de la tarjeta NO es un gasto</strong>. Si lo registraras como
          gasto duplicarías todo (ya lo contaste en la compra). Solo los intereses y cuotas de manejo
          son gasto adicional.
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>Soportes: qué guardar</CardTitle>
        <CardDescription>El extracto bancario no es soporte suficiente</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        <p>• <strong>Ventas:</strong> factura electrónica o documento equivalente por cada venta (o consolidado según tu obligación).</p>
        <p>• <strong>Fletes y compras:</strong> factura electrónica a tu nombre/NIT. Sin factura, el gasto no es deducible.</p>
        <p>• <strong>Dinero de terceros:</strong> constancia de la entrega (transferencia, recibo firmado).</p>
        <p>• En cada registro usa el campo <strong>Referencia de soporte</strong> para anotar el número de factura o comprobante.</p>
      </CardContent>
    </Card>
  </div>
);

export default Guia;