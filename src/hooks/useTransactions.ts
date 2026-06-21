
import { useState, useEffect } from 'react';
import { supabase, Database } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { Transaction } from '@/pages/Index';

type DatabaseTransaction = Database['public']['Tables']['transactions']['Row'];

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Convert database transaction to app transaction
  const convertTransaction = (dbTransaction: DatabaseTransaction): Transaction => ({
    id: dbTransaction.id,
    date: dbTransaction.fecha_operacion,
    description: dbTransaction.descripcion || '',
    type: dbTransaction.tipo_operacion as 'compra' | 'retiro',
    amountUSD: dbTransaction.monto_usd,
    dollarPrice: dbTransaction.precio_dolar_cop,
    totalPesos: dbTransaction.total_pesos_cop,
    ticker: (dbTransaction as any).ticker || '',
  });

  const fetchTransactions = async () => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('fecha_operacion', { ascending: false });

      if (error) {
        console.error('Error fetching transactions:', error);
        setLoading(false);
        return;
      }

      const convertedTransactions = data?.map(convertTransaction) || [];
      setTransactions(convertedTransactions);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          fecha_operacion: transaction.date,
          descripcion: transaction.description,
          tipo_operacion: transaction.type,
          monto_usd: transaction.amountUSD,
          precio_dolar_cop: transaction.dollarPrice,
          total_pesos_cop: transaction.totalPesos,
          ticker: transaction.ticker?.trim() ? transaction.ticker.trim().toUpperCase() : null,
        } as any)
        .select()
        .single();

      if (error) {
        console.error('Error adding transaction:', error);
        return;
      }

      const newTransaction = convertTransaction(data);
      setTransactions(prev => [newTransaction, ...prev]);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const updateTransaction = async (id: string, transaction: Omit<Transaction, 'id'>) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('transactions')
        .update({
          fecha_operacion: transaction.date,
          descripcion: transaction.description,
          tipo_operacion: transaction.type,
          monto_usd: transaction.amountUSD,
          precio_dolar_cop: transaction.dollarPrice,
          total_pesos_cop: transaction.totalPesos,
          ticker: transaction.ticker?.trim() ? transaction.ticker.trim().toUpperCase() : null,
        } as any)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating transaction:', error);
        return;
      }

      const updatedTransaction = convertTransaction(data);
      setTransactions(prev => 
        prev.map(t => t.id === id ? updatedTransaction : t)
      );
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deleting transaction:', error);
        return;
      }

      setTransactions(prev => prev.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [user]);

  return {
    transactions,
    loading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    refetch: fetchTransactions,
  };
};
