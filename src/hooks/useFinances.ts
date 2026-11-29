import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { FinanceRecord } from '@/types/finance';

export const useFinances = () => {
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const convertRecord = (row: any): FinanceRecord => ({
    id: row.id,
    fecha: row.fecha,
    tipo: row.tipo,
    categoria: row.categoria,
    descripcion: row.descripcion || '',
    monto: Number(row.monto),
    esIngresoPasivo: row.es_ingreso_pasivo || false,
    clasificacionFiscal: row.clasificacion_fiscal || 'no_definido',
    esDeTerceros: row.es_de_terceros || false,
    retencion: Number(row.retencion || 0),
    soporteRef: row.soporte_ref || '',
  });

  const fetchRecords = async () => {
    if (!user) {
      setRecords([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('income_expenses')
        .select('*')
        .eq('user_id', user.id)
        .order('fecha', { ascending: false });

      if (error) {
        console.error('Error fetching finance records:', error);
        setLoading(false);
        return;
      }

      setRecords((data || []).map(convertRecord));
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const addRecord = async (record: Omit<FinanceRecord, 'id'>) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('income_expenses')
        .insert({
          user_id: user.id,
          fecha: record.fecha,
          tipo: record.tipo,
          categoria: record.categoria,
          descripcion: record.descripcion,
          monto: record.monto,
          es_ingreso_pasivo: record.esIngresoPasivo,
          clasificacion_fiscal: record.clasificacionFiscal || 'no_definido',
          es_de_terceros: record.esDeTerceros ?? false,
          retencion: record.retencion || 0,
          soporte_ref: record.soporteRef || null,
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding record:', error);
        return;
      }

      setRecords(prev => [convertRecord(data), ...prev]);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const updateRecord = async (id: string, record: Omit<FinanceRecord, 'id'>) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('income_expenses')
        .update({
          fecha: record.fecha,
          tipo: record.tipo,
          categoria: record.categoria,
          descripcion: record.descripcion,
          monto: record.monto,
          es_ingreso_pasivo: record.esIngresoPasivo,
          clasificacion_fiscal: record.clasificacionFiscal || 'no_definido',
          es_de_terceros: record.esDeTerceros ?? false,
          retencion: record.retencion || 0,
          soporte_ref: record.soporteRef || null,
        })
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating record:', error);
        return;
      }

      setRecords(prev => prev.map(r => r.id === id ? convertRecord(data) : r));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const deleteRecord = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('income_expenses')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deleting record:', error);
        return;
      }

      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [user]);

  useEffect(() => {
    const handler = () => { fetchRecords(); };
    window.addEventListener('finanzas:changed', handler);
    return () => window.removeEventListener('finanzas:changed', handler);
  }, [user]);

  return { records, loading, addRecord, updateRecord, deleteRecord, refetch: fetchRecords };
};
