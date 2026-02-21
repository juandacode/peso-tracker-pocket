
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://haiysydmuqsuyspunbwz.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhhaXlzeWRtdXFzdXlzcHVuYnd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA4MTU1NTMsImV4cCI6MjA2NjM5MTU1M30.C42xOKEkQtkS48vcsXJ-kIP1J-fuxK0exC5BTWpTXgA";

// Set connection status to connected
(window as any).__supabase_connection_status = 'connected';

// Check if storage is available (may be blocked in iframes)
let storageAvailable = true;
try {
  window.localStorage.getItem('test');
} catch {
  storageAvailable = false;
  console.warn('localStorage not available, using in-memory storage');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: storageAvailable,
    autoRefreshToken: true,
    ...(storageAvailable ? {} : {
      storage: {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
      },
    }),
  }
});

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
