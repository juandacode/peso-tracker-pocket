import { useState } from 'react';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { TransactionList } from '@/components/transactions/TransactionList';
import { SummaryCards } from '@/components/summary/SummaryCards';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp, PieChart, Layers, Briefcase } from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { usePositions } from '@/hooks/usePositions';
import { useToast } from '@/hooks/use-toast';
import { InvestmentCharts } from '@/components/charts/InvestmentCharts';
import { InvestmentTickerSummary } from '@/components/charts/InvestmentTickerSummary';
import { PositionForm } from '@/components/positions/PositionForm';
import { PositionList } from '@/components/positions/PositionList';
import { PortfolioSummary } from '@/components/positions/PortfolioSummary';
import { Position, PositionInput } from '@/types/positions';
import { usdDisponible, costoPromedioDolar } from '@/lib/portfolio';
import { BackupManager } from '@/components/backup/BackupManager';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  type: 'compra' | 'retiro';
  amountUSD: number;
  dollarPrice: number;
  totalPesos: number;
  ticker?: string;
}

const Index = () => {
  const { transactions, loading, addTransaction, updateTransaction, deleteTransaction } = useTransactions();
  const { positions, addPosition, updatePosition, deletePosition } = usePositions();
  const { toast } = useToast();
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);

  const disponible = usdDisponible(transactions, positions);
  const tasaSugerida = costoPromedioDolar(transactions);

  const handleAddPosition = async (input: PositionInput) => {
    await addPosition(input);
    toast({ title: 'Operación registrada', description: `${input.tipo === 'compra' ? 'Compra' : 'Venta'} de ${input.ticker} guardada.` });
  };

  const handleUpdatePosition = async (id: string, input: PositionInput) => {
    await updatePosition(id, input);
    setEditingPosition(null);
    toast({ title: 'Operación actualizada', description: 'Los cambios se han guardado correctamente.' });
  };

  const handleDeletePosition = async (id: string) => {
    await deletePosition(id);
    toast({ title: 'Operación eliminada', variant: 'destructive' });
  };




  const handleAddTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    await addTransaction(transaction);
    toast({
      title: "Transacción registrada",
      description: "La transacción se ha guardado correctamente.",
    });
  };

  const handleUpdateTransaction = async (id: string, transaction: Omit<Transaction, 'id'>) => {
    await updateTransaction(id, transaction);
    setEditingTransaction(null);
    toast({
      title: "Transacción actualizada",
      description: "Los cambios se han guardado correctamente.",
    });
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
  };

  const handleDeleteTransaction = async (id: string) => {
    await deleteTransaction(id);
    toast({
      title: "Transacción eliminada",
      description: "La transacción se ha eliminado correctamente.",
      variant: "destructive",
    });
  };

  const handleCancelEdit = () => {
    setEditingTransaction(null);
  };

  const handleImportTransactions = async (importedTransactions: Omit<Transaction, 'id'>[]) => {
    for (const transaction of importedTransactions) {
      await addTransaction(transaction);
    }
    toast({
      title: "Importación completada",
      description: `Se han importado ${importedTransactions.length} transacciones.`,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando transacciones...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1 flex items-center gap-2">
            <DollarSign className="h-8 w-8 text-emerald-600" />
            Inversiones en USD
          </h1>
          <p className="text-muted-foreground">Administra tus inversiones en dólares de forma inteligente</p>
        </div>

        {/* Summary Cards */}
        <SummaryCards transactions={transactions} />

        {/* Main Content */}
        <Tabs defaultValue="transactions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5">
            <TabsTrigger value="transactions" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Transacciones
            </TabsTrigger>
            <TabsTrigger value="portfolio" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Portafolio
            </TabsTrigger>
            <TabsTrigger value="charts" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Gráficos
            </TabsTrigger>
            <TabsTrigger value="tickers" className="flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Por Activo
            </TabsTrigger>
            <TabsTrigger value="backup" className="flex items-center gap-2">
              <PieChart className="h-4 w-4" />
              Backup
            </TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Transaction Form */}
              <Card>
                <CardHeader>
                  <CardTitle>
                    {editingTransaction ? 'Editar Transacción' : 'Nueva Transacción'}
                  </CardTitle>
                  <CardDescription>
                    {editingTransaction 
                      ? 'Modifica los datos de la transacción seleccionada'
                      : 'Registra una nueva operación de compra o retiro'
                    }
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <TransactionForm 
                    onSubmit={handleAddTransaction}
                    onUpdate={handleUpdateTransaction}
                    editingTransaction={editingTransaction}
                    onCancelEdit={handleCancelEdit}
                  />
                </CardContent>
              </Card>

              {/* Transaction List */}
              <Card>
                <CardHeader>
                  <CardTitle>Historial de Transacciones</CardTitle>
                  <CardDescription>
                    Visualiza, edita y elimina tus operaciones registradas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <TransactionList 
                    transactions={transactions}
                    onEdit={handleEditTransaction}
                    onDelete={handleDeleteTransaction}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="portfolio" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {editingPosition ? 'Editar operación' : 'Nueva compra de activo'}
                  </CardTitle>
                  <CardDescription>
                    Registra acciones o ETFs usando los dólares que ya ingresaste al módulo
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <PositionForm
                    onSubmit={handleAddPosition}
                    onUpdate={handleUpdatePosition}
                    editingPosition={editingPosition}
                    onCancelEdit={() => setEditingPosition(null)}
                    usdDisponible={disponible}
                    tasaSugerida={tasaSugerida}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Operaciones por activo</CardTitle>
                  <CardDescription>Historial de compras y ventas de acciones o ETFs</CardDescription>
                </CardHeader>
                <CardContent>
                  <PositionList
                    positions={positions}
                    onEdit={setEditingPosition}
                    onDelete={handleDeletePosition}
                  />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Resumen del portafolio</CardTitle>
                <CardDescription>Costo fiscal acumulado por activo y efectivo en dólares sin invertir</CardDescription>
              </CardHeader>
              <CardContent>
                <PortfolioSummary positions={positions} transactions={transactions} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="charts">
            <Card>
              <CardHeader>
                <CardTitle>Análisis Gráfico</CardTitle>
                <CardDescription>
                  Visualiza la evolución de tus inversiones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <InvestmentCharts transactions={transactions} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tickers">
            <Card>
              <CardHeader>
                <CardTitle>Resumen por Activo</CardTitle>
                <CardDescription>
                  Total invertido en USD, COP y número de compras por ticker y por año
                </CardDescription>
              </CardHeader>
              <CardContent>
                <InvestmentTickerSummary transactions={transactions} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="backup">
            <Card>
              <CardHeader>
                <CardTitle>Backup y Restauración</CardTitle>
                <CardDescription>
                  Exporta e importa tus datos de forma segura
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BackupManager 
                  transactions={transactions}
                  onImportTransactions={handleImportTransactions}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
