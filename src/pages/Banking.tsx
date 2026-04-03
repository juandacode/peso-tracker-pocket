import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, ArrowLeftRight, BarChart3 } from 'lucide-react';
import { useBanking } from '@/hooks/useBanking';
import { useToast } from '@/hooks/use-toast';
import { AccountForm } from '@/components/banking/AccountForm';
import { AccountList } from '@/components/banking/AccountList';
import { MovementForm } from '@/components/banking/MovementForm';
import { MovementList } from '@/components/banking/MovementList';
import { BankingCharts } from '@/components/banking/BankingCharts';
import { BankAccount } from '@/types/banking';

const Banking = () => {
  const { accounts, movements, loading, addAccount, updateAccount, deleteAccount, addMovement, deleteMovement } = useBanking();
  const { toast } = useToast();
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);

  const handleAddAccount = async (account: Omit<BankAccount, 'id'>) => {
    await addAccount(account);
    toast({ title: 'Cuenta agregada', description: `${account.nombreBanco} registrada correctamente.` });
  };

  const handleUpdateAccount = async (id: string, account: Omit<BankAccount, 'id'>) => {
    await updateAccount(id, account);
    setEditingAccount(null);
    toast({ title: 'Cuenta actualizada' });
  };

  const handleDeleteAccount = async (id: string) => {
    await deleteAccount(id);
    toast({ title: 'Cuenta eliminada', variant: 'destructive' });
  };

  const handleAddMovement = async (movement: any) => {
    await addMovement(movement);
    toast({ title: 'Movimiento registrado', description: 'El saldo se actualizó automáticamente.' });
  };

  const handleDeleteMovement = async (id: string) => {
    await deleteMovement(id);
    toast({ title: 'Movimiento eliminado', variant: 'destructive', description: 'El saldo se revirtió.' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando cuentas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 max-w-7xl mx-auto overflow-x-hidden w-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-1">🏦 Cuentas Bancarias</h1>
        <p className="text-muted-foreground">Administra tus cuentas y movimientos bancarios</p>
      </div>

      <Tabs defaultValue="cuentas" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="cuentas" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Cuentas
          </TabsTrigger>
          <TabsTrigger value="movimientos" className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4" />
            Movimientos
          </TabsTrigger>
          <TabsTrigger value="graficos" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Gráficos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cuentas" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{editingAccount ? 'Editar Cuenta' : 'Nueva Cuenta'}</CardTitle>
                <CardDescription>Registra una cuenta bancaria</CardDescription>
              </CardHeader>
              <CardContent>
                <AccountForm
                  onSubmit={handleAddAccount}
                  onUpdate={handleUpdateAccount}
                  editingAccount={editingAccount}
                  onCancelEdit={() => setEditingAccount(null)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mis Cuentas</CardTitle>
                <CardDescription>Saldos actuales por cuenta</CardDescription>
              </CardHeader>
              <CardContent>
                <AccountList accounts={accounts} onEdit={setEditingAccount} onDelete={handleDeleteAccount} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="movimientos" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Nuevo Movimiento</CardTitle>
                <CardDescription>Registra un ingreso o egreso</CardDescription>
              </CardHeader>
              <CardContent>
                <MovementForm accounts={accounts} onSubmit={handleAddMovement} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Historial de Movimientos</CardTitle>
                <CardDescription>Últimos movimientos registrados</CardDescription>
              </CardHeader>
              <CardContent>
                <MovementList movements={movements} accounts={accounts} onDelete={handleDeleteMovement} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="graficos">
          <BankingCharts accounts={accounts} movements={movements} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Banking;
