
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      transactions: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          fecha_operacion: string;
          descripcion: string | null;
          tipo_operacion: 'compra' | 'retiro';
          monto_usd: number;
          precio_dolar_cop: number;
          total_pesos_cop: number;
        };
        Insert: {
          id?: string;
          created_at?: string;
          user_id: string;
          fecha_operacion: string;
          descripcion?: string | null;
          tipo_operacion: 'compra' | 'retiro';
          monto_usd: number;
          precio_dolar_cop: number;
          total_pesos_cop: number;
        };
        Update: {
          id?: string;
          created_at?: string;
          user_id?: string;
          fecha_operacion?: string;
          descripcion?: string | null;
          tipo_operacion?: 'compra' | 'retiro';
          monto_usd?: number;
          precio_dolar_cop?: number;
          total_pesos_cop?: number;
        };
      };
    };
  };
};
