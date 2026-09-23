import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, BarChart3, List, HandCoins } from 'lucide-react';
import { useFinances } from '@/hooks/useFinances';
import { useLoans } from '@/hooks/useLoans';
import { useToast } from '@/hooks/use-toast';
import { FinanceForm } from '@/components/finances/FinanceForm';
import { FinanceList } from '@/components/finances/FinanceList';
import { FinanceSummaryCards } from '@/components/finances/FinanceSummaryCards';
import { FinanceCharts } from '@/components/finances/FinanceCharts';
import { LoanForm } from '@/components/finances/LoanForm';
import { LoanList } from '@/components/finances/LoanList';
import { FinanceRecord } from '@/types/finance';
import { Loan, saldoPendiente } from '@/types/loan';

const Finances = () => {
  const { records, loading, addRecord, updateRecord, deleteRecord } = useFinances();
  const { loans, loading: loadingLoans, addLoan, updateLoan, addPayment, deleteLoan } = useLoans();
  const { toast } = useToast();
  const [editing, setEditing] = useState<FinanceRecord | null>(null);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);

  const totalPorCobrar = loans.reduce((s, l) => s + saldoPendiente(l), 0);
  const formatCOP = (v: number) => `$${v.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;

  const handleAdd = async (record: Omit<FinanceRecord, 'id'>) => {
    await addRecord(record);
    toast({ title: 'Registro guardado', description: 'El movimiento se ha registrado correctamente.' });
  };

  const handleUpdate = async (id: string, record: Omit<FinanceRecord, 'id'>) => {
    await updateRecord(id, record);
    setEditing(null);
    toast({ title: 'Registro actualizado', description: 'Los cambios se han guardado.' });
  };

  const handleDelete = async (id: string) => {
    await deleteRecord(id);
    toast({ title: 'Registro eliminado', variant: 'destructive' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando registros...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 max-w-7xl mx-auto overflow-x-hidden w-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-1">💰 Finanzas Personales</h1>
        <p className="text-muted-foreground">Controla tus ingresos y gastos hacia la independencia financiera</p>
      </div>

      <FinanceSummaryCards records={records} />

      <Tabs defaultValue="registros" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="registros" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            Registros
          </TabsTrigger>
          <TabsTrigger value="prestamos" className="flex items-center gap-2">
            <HandCoins className="h-4 w-4" />
            Préstamos
          </TabsTrigger>
          <TabsTrigger value="graficos" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Gráficos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="registros" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{editing ? 'Editar Registro' : 'Nuevo Registro'}</CardTitle>
                <CardDescription>
                  {editing ? 'Modifica los datos del registro' : 'Registra un nuevo ingreso o gasto'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FinanceForm
                  onSubmit={handleAdd}
                  onUpdate={handleUpdate}
                  editingRecord={editing}
                  onCancelEdit={() => setEditing(null)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Historial</CardTitle>
                <CardDescription>Tus ingresos y gastos registrados</CardDescription>
              </CardHeader>
              <CardContent>
                <FinanceList records={records} onEdit={setEditing} onDelete={handleDelete} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="graficos">
          <FinanceCharts records={records} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Finances;
