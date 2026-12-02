import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, ArrowLeftRight, BarChart3, ArrowRightLeft, CreditCard, FileSpreadsheet, Users, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBanking } from '@/hooks/useBanking';
import { useTransactions } from '@/hooks/useTransactions';
import { useToast } from '@/hooks/use-toast';
import { AccountForm } from '@/components/banking/AccountForm';
import { AccountList } from '@/components/banking/AccountList';
import { MovementForm } from '@/components/banking/MovementForm';
import { MovementList } from '@/components/banking/MovementList';
import { TransferForm } from '@/components/banking/TransferForm';
import { CardPaymentForm } from '@/components/banking/CardPaymentForm';
import { BankingCharts } from '@/components/banking/BankingCharts';
import { ConciliacionPanel } from '@/components/banking/ConciliacionPanel';
import { TercerosPanel } from '@/components/banking/TercerosPanel';
import { exportMovementsExcel } from '@/lib/exportExcel';
import { BankAccount } from '@/types/banking';

const Banking = () => {
  const { accounts, movements, loading, addAccount, updateAccount, deleteAccount, addMovement, deleteMovement, setConciliado } = useBanking();
  const { addTransaction } = useTransactions();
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

  const handleTransfer = async (data: {
    accountId: string;
    fecha: string;
    montoCOP: number;
    montoUSD: number;
    precioDolar: number;
    descripcion: string;
  }) => {
    const account = accounts.find(a => a.id === data.accountId);
    const descBase = data.descripcion?.trim() || 'Traslado a Inversiones USD';
    await addMovement({
      accountId: data.accountId,
      fecha: data.fecha,
      tipo: 'egreso',
      monto: data.montoCOP,
      descripcion: `[Traslado a Inversiones USD] ${descBase}`,
      saldoPosterior: null,
      clasificacion: 'traslado',
      esConciliado: false,
      soporteRef: '',
      titularTercero: '',
    });
    await addTransaction({
      date: data.fecha,
      description: `[Traslado desde ${account?.nombreBanco ?? 'banco'}] ${descBase}`,
      type: 'compra',
      amountUSD: data.montoUSD,
      dollarPrice: data.precioDolar,
      totalPesos: data.montoCOP,
    });
    toast({
      title: 'Traslado registrado',
      description: `Egreso de $${data.montoCOP.toLocaleString('es-CO')} COP y compra de US$${data.montoUSD.toLocaleString('es-CO')}.`,
    });
  };

  const handleCardPayment = async (data: { cardId: string; bankId: string; fecha: string; monto: number; descripcion: string }) => {
    const card = accounts.find(a => a.id === data.cardId);
    const bank = accounts.find(a => a.id === data.bankId);
    const desc = data.descripcion?.trim() || 'Pago de tarjeta de crédito';

    await addMovement({
      accountId: data.bankId,
      fecha: data.fecha,
      tipo: 'egreso',
      monto: data.monto,
      descripcion: `[Pago tarjeta ${card?.nombreBanco ?? ''}] ${desc}`,
      saldoPosterior: null,
      clasificacion: 'pago_tarjeta',
      esConciliado: false,
      soporteRef: '',
      titularTercero: '',
    });

    // Abono a la tarjeta: baja la deuda (saldo de la tarjeta)
    await addMovement({
      accountId: data.cardId,
      fecha: data.fecha,
      tipo: 'egreso',
      monto: data.monto,
      descripcion: `[Abono desde ${bank?.nombreBanco ?? 'banco'}] ${desc}`,
      saldoPosterior: null,
      clasificacion: 'pago_tarjeta',
      esConciliado: false,
      soporteRef: '',
      titularTercero: '',
    });

    toast({
      title: 'Pago registrado',
      description: `Se descontó $${data.monto.toLocaleString('es-CO')} del banco y bajó la deuda de la tarjeta.`,
    });
  };

  const handleExportExcel = () => {
    exportMovementsExcel(movements, accounts);
    toast({ title: 'Excel generado', description: `${movements.length} movimientos exportados.` });
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando cuentas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 max-w-7xl mx-auto overflow-x-hidden w-full">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold mb-1">🏦 Cuentas Bancarias</h1>
          <p className="text-muted-foreground">Administra tus cuentas, tarjetas y movimientos bancarios</p>
        </div>
        <Button variant="outline" onClick={handleExportExcel} className="gap-2">
          <FileSpreadsheet className="h-4 w-4" />
          Exportar a Excel
        </Button>
      </div>

      <Tabs defaultValue="cuentas" className="space-y-6">
        <TabsList className="flex w-full sm:grid sm:grid-cols-7">
          <TabsTrigger value="cuentas" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Cuentas
          </TabsTrigger>
          <TabsTrigger value="movimientos" className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4" />
            Movimientos
          </TabsTrigger>
          <TabsTrigger value="traslados" className="flex items-center gap-2">
            <ArrowRightLeft className="h-4 w-4" />
            Traslados
          </TabsTrigger>
          <TabsTrigger value="tarjetas" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Tarjetas
          </TabsTrigger>
          <TabsTrigger value="terceros" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Terceros
          </TabsTrigger>
          <TabsTrigger value="conciliacion" className="flex items-center gap-2">
            <CheckCheck className="h-4 w-4" />
            <span>Conciliación</span>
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
                  accounts={accounts}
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

        <TabsContent value="traslados" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Nuevo Traslado a Inversiones USD</CardTitle>
                <CardDescription>Descuenta del banco y registra la compra USD</CardDescription>
              </CardHeader>
              <CardContent>
                <TransferForm accounts={accounts} onSubmit={handleTransfer} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>¿Cómo funciona?</CardTitle>
                <CardDescription>Vinculación entre módulos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>1. Selecciona la cuenta COP (ej. Bancolombia) desde la que pagas.</p>
                <p>2. Indica los USD comprados y el precio del dólar usado.</p>
                <p>3. Se creará automáticamente:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Un <strong>egreso</strong> en la cuenta bancaria (descuenta saldo).</li>
                  <li>Una <strong>compra</strong> en Inversiones USD (suma al portafolio).</li>
                </ul>
                <p className="text-xs pt-2 border-t">
                  Las descripciones quedan marcadas con <code>[Traslado...]</code> para identificarlas fácilmente.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="tarjetas" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Pago de Tarjeta de Crédito</CardTitle>
                <CardDescription>Descuenta del banco y baja la deuda de la tarjeta</CardDescription>
              </CardHeader>
              <CardContent>
                <CardPaymentForm accounts={accounts} onSubmit={handleCardPayment} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cómo manejar la tarjeta</CardTitle>
                <CardDescription>Evita duplicar gastos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>1. Crea la tarjeta como cuenta y marca “Es tarjeta de crédito”. Su saldo es la <strong>deuda</strong>.</p>
                <p>2. Cada compra con la tarjeta se registra en Movimientos como <strong>ingreso</strong> en la tarjeta (aumenta la deuda) con clasificación “Compra con tarjeta”.</p>
                <p>3. Cuando pagas, usa este formulario: se crea el egreso en el banco y el abono que reduce la deuda.</p>
                <p className="text-xs pt-2 border-t">
                  El pago de la tarjeta <strong>no es un gasto</strong>: el gasto ya lo contaste en la compra.
                  Solo intereses y cuota de manejo se registran como gasto adicional.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="graficos">
          <BankingCharts accounts={accounts} movements={movements} />
        </TabsContent>

        <TabsContent value="conciliacion">
          <ConciliacionPanel accounts={accounts} movements={movements} onSetConciliado={setConciliado} />
        </TabsContent>

        <TabsContent value="terceros">
          <TercerosPanel accounts={accounts} movements={movements} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Banking;
