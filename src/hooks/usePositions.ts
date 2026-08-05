import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { Position, PositionInput } from '@/types/positions';

const toPosition = (row: any): Position => ({
  id: row.id,
  fecha: row.fecha,
  ticker: row.ticker,
  nombre: row.nombre || '',
  tipo: row.tipo === 'venta' ? 'venta' : 'compra',
  acciones: Number(row.acciones) || 0,
  precioAccionUsd: Number(row.precio_accion_usd) || 0,
  totalUsd: Number(row.total_usd) || 0,
  comisionUsd: Number(row.comision_usd) || 0,
  tasaCop: row.tasa_cop === null || row.tasa_cop === undefined ? null : Number(row.tasa_cop),
  totalCop: row.total_cop === null || row.total_cop === undefined ? null : Number(row.total_cop),
  notas: row.notas || '',
});

const toRow = (p: PositionInput) => ({
  fecha: p.fecha,
  ticker: p.ticker.trim().toUpperCase(),
  nombre: p.nombre?.trim() || null,
  tipo: p.tipo,
  acciones: p.acciones,
  precio_accion_usd: p.precioAccionUsd,
  total_usd: p.totalUsd,
  comision_usd: p.comisionUsd,
  tasa_cop: p.tasaCop,
  total_cop: p.totalCop,
  notas: p.notas?.trim() || null,
});

export const usePositions = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchPositions = useCallback(async () => {
    if (!user) {
      setPositions([]);
      setLoading(false);
      return;
    }
    const { data, error } = await (supabase as any)
      .from('investment_positions')
      .select('*')
      .eq('user_id', user.id)
      .order('fecha', { ascending: false });

    if (error) console.error('Error fetching positions:', error);
    else setPositions((data || []).map(toPosition));
    setLoading(false);
  }, [user]);

  const addPosition = async (input: PositionInput) => {
    if (!user) return;
    const { data, error } = await (supabase as any)
      .from('investment_positions')
      .insert({ user_id: user.id, ...toRow(input) })
      .select()
      .single();
    if (error) {
      console.error('Error adding position:', error);
      return;
    }
    setPositions(prev => [toPosition(data), ...prev]);
  };

  const updatePosition = async (id: string, input: PositionInput) => {
    if (!user) return;
    const { data, error } = await (supabase as any)
      .from('investment_positions')
      .update(toRow(input))
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();
    if (error) {
      console.error('Error updating position:', error);
      return;
    }
    setPositions(prev => prev.map(p => (p.id === id ? toPosition(data) : p)));
  };

  const deletePosition = async (id: string) => {
    if (!user) return;
    const { error } = await (supabase as any)
      .from('investment_positions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      console.error('Error deleting position:', error);
      return;
    }
    setPositions(prev => prev.filter(p => p.id !== id));
  };

  useEffect(() => {
    fetchPositions();
  }, [fetchPositions]);

  return { positions, loading, addPosition, updatePosition, deletePosition, refetch: fetchPositions };
};