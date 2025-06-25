
import { createClient } from '@supabase/supabase-js';

// In Lovable, when connected to Supabase, these variables are automatically provided
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase: any;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Supabase configuration missing!');
  console.log('📋 To fix this:');
  console.log('1. Click the green "Supabase" button in the top right of Lovable');
  console.log('2. Create a new Supabase project or connect to an existing one');
  console.log('3. The environment variables will be automatically configured');
  
  // Create a mock client to prevent the app from crashing
  // This allows the UI to load and show the connection instructions
  const mockClient = {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signUp: () => Promise.resolve({ error: { message: 'Supabase not configured' } }),
      signInWithPassword: () => Promise.resolve({ error: { message: 'Supabase not configured' } }),
      signOut: () => Promise.resolve()
    },
    from: () => ({
      select: () => ({ 
        eq: () => ({ 
          order: () => Promise.resolve({ data: [], error: null })
        })
      }),
      insert: () => ({ 
        select: () => ({ 
          single: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } })
        })
      })
    })
  };
  
  // @ts-ignore - Mock client for development
  (window as any).__supabase_connection_status = 'disconnected';
  supabase = mockClient;
} else {
  (window as any).__supabase_connection_status = 'connected';
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

export { supabase };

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
