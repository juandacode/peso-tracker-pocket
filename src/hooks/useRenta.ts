import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { PatrimonioItem, RentaConfig, CorteRenta } from '@/types/renta';

const convertItem = (row: any): PatrimonioItem => ({
  id: row.id,
  anio: row.anio,
  corte: row.corte,
  naturaleza: row.naturaleza,
  categoria: row.categoria,
  descripcion: row.descripcion || '',
  moneda: row.moneda,
  valorOrigen: Number(row.valor_origen),
  tasaCambio: row.tasa_cambio === null ? null : Number(row.tasa_cambio),
  valorCop: Number(row.valor_cop),
  origen: row.origen,
  notas: row.notas || '',
});

export const useRenta = (anio: number) => {
  const [items, setItems] = useState<PatrimonioItem[]>([]);
  const [config, setConfig] = useState<RentaConfig>({ anio, trmCierre: null, notas: '' });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchData = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const [itemsRes, configRes] = await Promise.all([
      supabase
        .from('renta_patrimonio')
        .select('*')
        .eq('user_id', user.id)
        .eq('anio', anio)
        .order('created_at'),
      supabase.from('renta_config').select('*').eq('user_id', user.id).eq('anio', anio).maybeSingle(),
    ]);

    if (itemsRes.error) console.error('Error fetching patrimonio:', itemsRes.error);
    else setItems((itemsRes.data || []).map(convertItem));

    if (configRes.data) {
      setConfig({
        anio,
        trmCierre: configRes.data.trm_cierre === null ? null : Number(configRes.data.trm_cierre),
        notas: configRes.data.notas || '',
      });
    } else {
      setConfig({ anio, trmCierre: null, notas: '' });
    }
    setLoading(false);
  }, [user, anio]);

  const addItem = async (item: Omit<PatrimonioItem, 'id'>) => {
    if (!user) return;
    const { data, error } = await supabase
      .from('renta_patrimonio')
      .insert({
        user_id: user.id,
        anio: item.anio,
        corte: item.corte,
        naturaleza: item.naturaleza,
        categoria: item.categoria,
        descripcion: item.descripcion,
        moneda: item.moneda,
        valor_origen: item.valorOrigen,
        tasa_cambio: item.tasaCambio,
        valor_cop: item.valorCop,
        origen: item.origen,
        notas: item.notas,
      })
      .select()
      .single();
    if (error) return console.error('Error adding patrimonio item:', error);
    setItems((prev) => [...prev, convertItem(data)]);
  };

  const addItems = async (newItems: Omit<PatrimonioItem, 'id'>[]) => {
    if (!user || newItems.length === 0) return;
    const { data, error } = await supabase
      .from('renta_patrimonio')
      .insert(
        newItems.map((item) => ({
          user_id: user.id,
          anio: item.anio,
          corte: item.corte,
          naturaleza: item.naturaleza,
          categoria: item.categoria,
          descripcion: item.descripcion,
          moneda: item.moneda,
          valor_origen: item.valorOrigen,
          tasa_cambio: item.tasaCambio,
          valor_cop: item.valorCop,
          origen: item.origen,
          notas: item.notas,
        })),
      )
      .select();
    if (error) return console.error('Error adding patrimonio items:', error);
    setItems((prev) => [...prev, ...(data || []).map(convertItem)]);
  };

  const updateItem = async (id: string, item: Omit<PatrimonioItem, 'id'>) => {
    if (!user) return;
    const { data, error } = await supabase
      .from('renta_patrimonio')
      .update({
        corte: item.corte,
        naturaleza: item.naturaleza,
        categoria: item.categoria,
        descripcion: item.descripcion,
        moneda: item.moneda,
        valor_origen: item.valorOrigen,
        tasa_cambio: item.tasaCambio,
        valor_cop: item.valorCop,
        origen: item.origen,
        notas: item.notas,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();
    if (error) return console.error('Error updating patrimonio item:', error);
    setItems((prev) => prev.map((i) => (i.id === id ? convertItem(data) : i)));
  };

  const deleteItem = async (id: string) => {
    if (!user) return;
    const { error } = await supabase.from('renta_patrimonio').delete().eq('id', id).eq('user_id', user.id);
    if (error) return console.error('Error deleting patrimonio item:', error);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const deleteCorte = async (corte: CorteRenta) => {
    if (!user) return;
    const { error } = await supabase
      .from('renta_patrimonio')
      .delete()
      .eq('user_id', user.id)
      .eq('anio', anio)
      .eq('corte', corte);
    if (error) return console.error('Error deleting corte:', error);
    setItems((prev) => prev.filter((i) => i.corte !== corte));
  };

  const saveConfig = async (next: Partial<RentaConfig>) => {
    if (!user) return;
    const merged = { ...config, ...next, anio };
    const { error } = await supabase
      .from('renta_config')
      .upsert(
        { user_id: user.id, anio, trm_cierre: merged.trmCierre, notas: merged.notas },
        { onConflict: 'user_id,anio' },
      );
    if (error) return console.error('Error saving renta config:', error);
    setConfig(merged);
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { items, config, loading, addItem, addItems, updateItem, deleteItem, deleteCorte, saveConfig, refetch: fetchData };
};