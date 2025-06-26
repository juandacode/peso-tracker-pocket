
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Download, Upload, FileJson, AlertTriangle } from 'lucide-react';
import { Transaction } from '@/pages/Index';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

interface BackupManagerProps {
  transactions: Transaction[];
  onImportTransactions: (transactions: Omit<Transaction, 'id'>[]) => Promise<void>;
}

export const BackupManager = ({ transactions, onImportTransactions }: BackupManagerProps) => {
  const [importing, setImporting] = useState(false);
  const { toast } = useToast();

  const exportData = () => {
    try {
      const dataToExport = {
        version: "1.0",
        exportDate: new Date().toISOString(),
        transactions: transactions.map(t => ({
          date: t.date,
          description: t.description,
          type: t.type,
          amountUSD: t.amountUSD,
          dollarPrice: t.dollarPrice,
          totalPesos: t.totalPesos
        }))
      };

      const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
        type: 'application/json'
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `inversiones_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Backup exportado",
        description: `Se han exportado ${transactions.length} transacciones correctamente.`,
      });
    } catch (error) {
      toast({
        title: "Error al exportar",
        description: "No se pudo crear el archivo de backup.",
        variant: "destructive",
      });
    }
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);

    try {
      const text = await file.text();
      const importedData = JSON.parse(text);

      // Validar estructura del archivo
      if (!importedData.transactions || !Array.isArray(importedData.transactions)) {
        throw new Error('Formato de archivo inválido');
      }

      // Validar cada transacción
      const validTransactions = importedData.transactions.filter((t: any) => {
        return t.date && t.type && 
               typeof t.amountUSD === 'number' && 
               typeof t.dollarPrice === 'number' && 
               typeof t.totalPesos === 'number' &&
               ['compra', 'retiro'].includes(t.type);
      });

      if (validTransactions.length === 0) {
        throw new Error('No se encontraron transacciones válidas en el archivo');
      }

      await onImportTransactions(validTransactions);

      toast({
        title: "Backup restaurado",
        description: `Se han importado ${validTransactions.length} transacciones correctamente.`,
      });

    } catch (error) {
      console.error('Error importing backup:', error);
      toast({
        title: "Error al importar",
        description: error instanceof Error ? error.message : "El archivo no tiene el formato correcto.",
        variant: "destructive",
      });
    } finally {
      setImporting(false);
      // Reset input value
      event.target.value = '';
    }
  };

  const totalValue = transactions.reduce((sum, t) => 
    t.type === 'compra' ? sum + t.totalPesos : sum - t.totalPesos, 0
  );

  return (
    <div className="space-y-6">
      {/* Información del Backup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileJson className="h-5 w-5" />
            Información del Backup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-blue-600 font-medium">Total de Transacciones</p>
              <p className="text-2xl font-bold text-blue-800">{transactions.length}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <p className="text-green-600 font-medium">Valor Total</p>
              <p className="text-2xl font-bold text-green-800">
                ${totalValue.toLocaleString('es-CO')} COP
              </p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <p className="text-purple-600 font-medium">Última Transacción</p>
              <p className="text-lg font-bold text-purple-800">
                {transactions.length > 0 
                  ? new Date(Math.max(...transactions.map(t => new Date(t.date).getTime()))).toLocaleDateString('es-CO')
                  : 'N/A'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Exportar Datos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Exportar Datos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-600">
            Descarga un archivo JSON con todas tus transacciones para crear un respaldo seguro.
          </p>
          <Button 
            onClick={exportData}
            disabled={transactions.length === 0}
            className="w-full sm:w-auto"
          >
            <Download className="h-4 w-4 mr-2" />
            Descargar Backup ({transactions.length} transacciones)
          </Button>
        </CardContent>
      </Card>

      {/* Importar Datos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Restaurar Datos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-yellow-50 p-4 rounded-lg flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-yellow-800 mb-1">¡Importante!</p>
              <p className="text-yellow-700">
                Al importar datos, se añadirán a las transacciones existentes. 
                No se eliminará ninguna transacción actual.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="backup-file">Seleccionar archivo de backup (JSON)</Label>
            <Input
              id="backup-file"
              type="file"
              accept=".json"
              onChange={handleFileImport}
              disabled={importing}
            />
          </div>

          {importing && (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Importando transacciones...</p>
            </div>
          )}

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                <Upload className="h-4 w-4 mr-2" />
                Instrucciones de Uso
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cómo usar el Backup</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="font-medium mb-1">Para exportar:</p>
                      <p>Haz clic en "Descargar Backup" para guardar todas tus transacciones en un archivo JSON.</p>
                    </div>
                    <div>
                      <p className="font-medium mb-1">Para importar:</p>
                      <p>Selecciona un archivo JSON de backup válido. Las transacciones se añadirán a las existentes.</p>
                    </div>
                    <div>
                      <p className="font-medium mb-1">Formato esperado:</p>
                      <p>El archivo debe contener un objeto JSON con un array "transactions" con las transacciones válidas.</p>
                    </div>
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogAction>Entendido</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
};
