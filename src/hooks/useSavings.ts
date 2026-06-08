import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { SavingsRecord } from '@/types/savings';

export const useSavings = () => {
  const [records, setRecords] = useState<SavingsRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const convert = (row: any): SavingsRecord => ({
    id: row.id,
    fecha: row.fecha,
    monto: Number(row.monto),
    descripcion: row.descripcion || '',
  });

  const fetch = async () => {
    if (!user) {
      setRecords([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('savings' as any)
      .select('*')
      .eq('user_id', user.id)
      .order('fecha', { ascending: false });
    if (error) {
      console.error('Error fetching savings:', error);
      setLoading(false);
      return;
    }
    setRecords((data || []).map(convert));
    setLoading(false);
  };

  const addRecord = async (record: Omit<SavingsRecord, 'id'>) => {
    if (!user) return;
    const { data, error } = await supabase
      .from('savings' as any)
      .insert({
        user_id: user.id,
        fecha: record.fecha,
        monto: record.monto,
        descripcion: record.descripcion,
      })
      .select()
      .single();
    if (error) {
      console.error('Error adding savings:', error);
      return;
    }
    setRecords(prev => [convert(data), ...prev]);
  };

  const deleteRecord = async (id: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('savings' as any)
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      console.error('Error deleting savings:', error);
      return;
    }
    setRecords(prev => prev.filter(r => r.id !== id));
  };

  useEffect(() => {
    fetch();
  }, [user]);

  return { records, loading, addRecord, deleteRecord, refetch: fetch };
};