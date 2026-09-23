import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { Loan } from '@/types/loan';

export const useLoans = () => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const convert = (row: any): Loan => ({
    id: row.id,
    fecha: row.fecha,
    prestatario: row.prestatario,
    descripcion: row.descripcion || '',
    monto: Number(row.monto),
    montoPagado: Number(row.monto_pagado || 0),
    estado: row.estado === 'pagado' ? 'pagado' : 'pendiente',
  });

  const fetchLoans = async () => {
    if (!user) {
      setLoans([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('prestamos' as any)
      .select('*')
      .eq('user_id', user.id)
      .order('fecha', { ascending: false });
    if (error) {
      console.error('Error fetching loans:', error);
      setLoading(false);
      return;
    }
    setLoans((data || []).map(convert));
    setLoading(false);
  };

  const addLoan = async (loan: Omit<Loan, 'id' | 'montoPagado' | 'estado'>) => {
    if (!user) return;
    const { data, error } = await supabase
      .from('prestamos' as any)
      .insert({
        user_id: user.id,
        fecha: loan.fecha,
        prestatario: loan.prestatario,
        descripcion: loan.descripcion,
        monto: loan.monto,
      })
      .select()
      .single();
    if (error) {
      console.error('Error adding loan:', error);
      return;
    }
    setLoans(prev => [convert(data), ...prev]);
  };

  const updateLoan = async (id: string, loan: Omit<Loan, 'id' | 'montoPagado' | 'estado'>) => {
    if (!user) return;
    const { data, error } = await supabase
      .from('prestamos' as any)
      .update({
        fecha: loan.fecha,
        prestatario: loan.prestatario,
        descripcion: loan.descripcion,
        monto: loan.monto,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();
    if (error) {
      console.error('Error updating loan:', error);
      return;
    }
    setLoans(prev => prev.map(l => (l.id === id ? convert(data) : l)));
  };

  const addPayment = async (loan: Loan, abono: number) => {
    if (!user || abono <= 0) return;
    const nuevoPagado = loan.montoPagado + abono;
    const nuevoEstado = nuevoPagado >= loan.monto ? 'pagado' : 'pendiente';
    const { data, error } = await supabase
      .from('prestamos' as any)
      .update({ monto_pagado: nuevoPagado, estado: nuevoEstado })
      .eq('id', loan.id)
      .eq('user_id', user.id)
      .select()
      .single();
    if (error) {
      console.error('Error adding payment:', error);
      return;
    }
    setLoans(prev => prev.map(l => (l.id === loan.id ? convert(data) : l)));
  };

  const deleteLoan = async (id: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('prestamos' as any)
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      console.error('Error deleting loan:', error);
      return;
    }
    setLoans(prev => prev.filter(l => l.id !== id));
  };

  useEffect(() => {
    fetchLoans();
  }, [user]);

  return { loans, loading, addLoan, updateLoan, addPayment, deleteLoan, refetch: fetchLoans };
};
