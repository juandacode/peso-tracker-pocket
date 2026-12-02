import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { BankAccount, BankMovement } from '@/types/banking';

export const useBanking = () => {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [movements, setMovements] = useState<BankMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const convertAccount = (row: any): BankAccount => ({
    id: row.id,
    nombreBanco: row.nombre_banco,
    tipoCuenta: row.tipo_cuenta,
    moneda: row.moneda,
    saldoActual: Number(row.saldo_actual),
    descripcion: row.descripcion || '',
    activa: row.activa,
    esPasivo: row.es_pasivo ?? false,
    esTarjetaCredito: row.es_tarjeta_credito ?? false,
    cupoTotal: row.cupo_total !== null && row.cupo_total !== undefined ? Number(row.cupo_total) : null,
    cuentaPagoId: row.cuenta_pago_id ?? null,
  });

  const convertMovement = (row: any): BankMovement => ({
    id: row.id,
    accountId: row.account_id,
    fecha: row.fecha,
    tipo: row.tipo,
    monto: Number(row.monto),
    descripcion: row.descripcion || '',
    saldoPosterior: row.saldo_posterior ? Number(row.saldo_posterior) : null,
    clasificacion: row.clasificacion ?? 'personal',
    esConciliado: row.es_conciliado ?? false,
    soporteRef: row.soporte_ref ?? '',
    titularTercero: row.titular_tercero ?? '',
  });

  const fetchData = async () => {
    if (!user) {
      setAccounts([]);
      setMovements([]);
      setLoading(false);
      return;
    }

    try {
      const [accountsRes, movementsRes] = await Promise.all([
        supabase.from('bank_accounts').select('*').eq('user_id', user.id).order('nombre_banco'),
        supabase.from('bank_movements').select('*').eq('user_id', user.id).order('fecha', { ascending: false }),
      ]);

      if (!accountsRes.error) setAccounts((accountsRes.data || []).map(convertAccount));
      if (!movementsRes.error) setMovements((movementsRes.data || []).map(convertMovement));
    } catch (error) {
      console.error('Error fetching banking data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Account CRUD
  const addAccount = async (account: Omit<BankAccount, 'id'>) => {
    if (!user) return;
    const { data, error } = await supabase.from('bank_accounts').insert({
      user_id: user.id,
      nombre_banco: account.nombreBanco,
      tipo_cuenta: account.tipoCuenta,
      moneda: account.moneda,
      saldo_actual: account.saldoActual,
      descripcion: account.descripcion,
      activa: account.activa,
      es_pasivo: account.esPasivo,
      es_tarjeta_credito: account.esTarjetaCredito,
      cupo_total: account.cupoTotal,
      cuenta_pago_id: account.cuentaPagoId,
    }).select().single();

    if (!error && data) setAccounts(prev => [...prev, convertAccount(data)]);
  };

  const updateAccount = async (id: string, account: Omit<BankAccount, 'id'>) => {
    if (!user) return;
    const { data, error } = await supabase.from('bank_accounts').update({
      nombre_banco: account.nombreBanco,
      tipo_cuenta: account.tipoCuenta,
      moneda: account.moneda,
      saldo_actual: account.saldoActual,
      descripcion: account.descripcion,
      activa: account.activa,
      es_pasivo: account.esPasivo,
      es_tarjeta_credito: account.esTarjetaCredito,
      cupo_total: account.cupoTotal,
      cuenta_pago_id: account.cuentaPagoId,
    }).eq('id', id).eq('user_id', user.id).select().single();

    if (!error && data) setAccounts(prev => prev.map(a => a.id === id ? convertAccount(data) : a));
  };

  const deleteAccount = async (id: string) => {
    if (!user) return;
    const { error } = await supabase.from('bank_accounts').delete().eq('id', id).eq('user_id', user.id);
    if (!error) {
      setAccounts(prev => prev.filter(a => a.id !== id));
      setMovements(prev => prev.filter(m => m.accountId !== id));
    }
  };

  // Movement CRUD
  const addMovement = async (movement: Omit<BankMovement, 'id'>) => {
    if (!user) return;

    // Update account balance
    const account = accounts.find(a => a.id === movement.accountId);
    if (!account) return;

    const newBalance = movement.tipo === 'ingreso'
      ? account.saldoActual + movement.monto
      : account.saldoActual - movement.monto;

    const { data, error } = await supabase.from('bank_movements').insert({
      user_id: user.id,
      account_id: movement.accountId,
      fecha: movement.fecha,
      tipo: movement.tipo,
      monto: movement.monto,
      descripcion: movement.descripcion,
      saldo_posterior: newBalance,
      clasificacion: movement.clasificacion || 'personal',
      es_conciliado: movement.esConciliado ?? false,
      soporte_ref: movement.soporteRef || null,
      titular_tercero: movement.titularTercero || null,
    }).select().single();

    if (!error && data) {
      setMovements(prev => [convertMovement(data), ...prev]);
      // Update account balance
      await supabase.from('bank_accounts').update({ saldo_actual: newBalance }).eq('id', movement.accountId).eq('user_id', user.id);
      setAccounts(prev => prev.map(a => a.id === movement.accountId ? { ...a, saldoActual: newBalance } : a));
    }
    return true;
  };

  const deleteMovement = async (id: string) => {
    if (!user) return;
    const movement = movements.find(m => m.id === id);
    if (!movement) return;

    const { error } = await supabase.from('bank_movements').delete().eq('id', id).eq('user_id', user.id);
    if (!error) {
      // Reverse balance change
      const account = accounts.find(a => a.id === movement.accountId);
      if (account) {
        const revertedBalance = movement.tipo === 'ingreso'
          ? account.saldoActual - movement.monto
          : account.saldoActual + movement.monto;
        await supabase.from('bank_accounts').update({ saldo_actual: revertedBalance }).eq('id', movement.accountId).eq('user_id', user.id);
        setAccounts(prev => prev.map(a => a.id === movement.accountId ? { ...a, saldoActual: revertedBalance } : a));
      }
      setMovements(prev => prev.filter(m => m.id !== id));
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const setConciliado = async (ids: string[], value: boolean) => {
    if (!user || ids.length === 0) return;
    const { error } = await supabase.from('bank_movements').update({ es_conciliado: value }).in('id', ids);
    if (error) throw error;
    setMovements(prev => prev.map(m => (ids.includes(m.id) ? { ...m, esConciliado: value } : m)));
  };

  return { accounts, movements, loading, addAccount, updateAccount, deleteAccount, addMovement, deleteMovement, setConciliado, refetch: fetchData };
};
