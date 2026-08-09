import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileSpreadsheet, FileJson } from 'lucide-react';
import { useBanking } from '@/hooks/useBanking';
import { useFinances } from '@/hooks/useFinances';
import { useTransactions } from '@/hooks/useTransactions';
import { usePositions } from '@/hooks/usePositions';
import { useToast } from '@/hooks/use-toast';
import { exportFullExcel, exportFullJson, exportMovementsExcel } from '@/lib/exportExcel';

const Datos = () => {
  const { accounts, movements } = useBanking();
  const { records } = useFinances();
  const { transactions } = useTransactions();
  const { positions } = usePositions();
  const { toast } = useToast();

  const payload = { accounts, movements, finances: records, transactions, positions };

  return (
    <div className="p-2 sm:p-4 max-w-4xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-1">💾 Datos y Backup</h1>
        <p className="text-muted-foreground">Exporta todo a Excel o crea una copia de seguridad completa.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileSpreadsheet className="h-5 w-5" /> Exportar a Excel</CardTitle>
            <CardDescription>Un archivo con una hoja por módulo</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full gap-2"
              onClick={() => {
                exportFullExcel(payload);
                toast({ title: 'Excel completo generado' });
              }}
            >
              <Download className="h-4 w-4" /> Excel completo
            </Button>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => {
                exportMovementsExcel(movements, accounts);
                toast({ title: 'Movimientos exportados' });
              }}
            >
              <Download className="h-4 w-4" /> Solo movimientos bancarios
            </Button>
            <p className="text-xs text-muted-foreground">
              Incluye movimientos con su clasificación, conciliación y soportes: listo para pasarle a tu contador.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileJson className="h-5 w-5" /> Backup completo (JSON)</CardTitle>
            <CardDescription>Copia de seguridad de toda tu información</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full gap-2"
              onClick={() => {
                exportFullJson(payload);
                toast({ title: 'Backup creado', description: 'Guárdalo en un lugar seguro.' });
              }}
            >
              <Download className="h-4 w-4" /> Crear backup ahora
            </Button>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Cuentas: {accounts.length} · Movimientos: {movements.length}</p>
              <p>Ingresos/Gastos: {records.length} · Compras USD: {transactions.length} · Portafolio: {positions.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Datos;