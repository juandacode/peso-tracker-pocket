export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      bank_accounts: {
        Row: {
          activa: boolean
          created_at: string
          cuenta_pago_id: string | null
          cupo_total: number | null
          descripcion: string | null
          es_pasivo: boolean
          es_tarjeta_credito: boolean
          id: string
          moneda: string
          nombre_banco: string
          saldo_actual: number
          tipo_cuenta: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          created_at?: string
          cuenta_pago_id?: string | null
          cupo_total?: number | null
          descripcion?: string | null
          es_pasivo?: boolean
          es_tarjeta_credito?: boolean
          id?: string
          moneda?: string
          nombre_banco: string
          saldo_actual?: number
          tipo_cuenta?: string
          user_id: string
        }
        Update: {
          activa?: boolean
          created_at?: string
          cuenta_pago_id?: string | null
          cupo_total?: number | null
          descripcion?: string | null
          es_pasivo?: boolean
          es_tarjeta_credito?: boolean
          id?: string
          moneda?: string
          nombre_banco?: string
          saldo_actual?: number
          tipo_cuenta?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_accounts_cuenta_pago_id_fkey"
            columns: ["cuenta_pago_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_movements: {
        Row: {
          account_id: string
          clasificacion: string
          created_at: string
          descripcion: string | null
          es_conciliado: boolean
          fecha: string
          id: string
          monto: number
          saldo_posterior: number | null
          soporte_ref: string | null
          tipo: string
          titular_tercero: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          clasificacion?: string
          created_at?: string
          descripcion?: string | null
          es_conciliado?: boolean
          fecha: string
          id?: string
          monto: number
          saldo_posterior?: number | null
          soporte_ref?: string | null
          tipo: string
          titular_tercero?: string | null
          user_id: string
        }
        Update: {
          account_id?: string
          clasificacion?: string
          created_at?: string
          descripcion?: string | null
          es_conciliado?: boolean
          fecha?: string
          id?: string
          monto?: number
          saldo_posterior?: number | null
          soporte_ref?: string | null
          tipo?: string
          titular_tercero?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_movements_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      income_expenses: {
        Row: {
          categoria: string
          clasificacion_fiscal: string
          created_at: string
          descripcion: string | null
          es_de_terceros: boolean
          es_ingreso_pasivo: boolean
          fecha: string
          id: string
          monto: number
          retencion: number
          soporte_ref: string | null
          tipo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          clasificacion_fiscal?: string
          created_at?: string
          descripcion?: string | null
          es_de_terceros?: boolean
          es_ingreso_pasivo?: boolean
          fecha: string
          id?: string
          monto: number
          retencion?: number
          soporte_ref?: string | null
          tipo: string
          user_id: string
        }
        Update: {
          categoria?: string
          clasificacion_fiscal?: string
          created_at?: string
          descripcion?: string | null
          es_de_terceros?: boolean
          es_ingreso_pasivo?: boolean
          fecha?: string
          id?: string
          monto?: number
          retencion?: number
          soporte_ref?: string | null
          tipo?: string
          user_id?: string
        }
        Relationships: []
      }
      investment_positions: {
        Row: {
          acciones: number
          comision_usd: number
          created_at: string
          fecha: string
          id: string
          nombre: string | null
          notas: string | null
          precio_accion_usd: number
          tasa_cop: number | null
          ticker: string
          tipo: string
          total_cop: number | null
          total_usd: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acciones?: number
          comision_usd?: number
          created_at?: string
          fecha: string
          id?: string
          nombre?: string | null
          notas?: string | null
          precio_accion_usd?: number
          tasa_cop?: number | null
          ticker: string
          tipo?: string
          total_cop?: number | null
          total_usd?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          acciones?: number
          comision_usd?: number
          created_at?: string
          fecha?: string
          id?: string
          nombre?: string | null
          notas?: string | null
          precio_accion_usd?: number
          tasa_cop?: number | null
          ticker?: string
          tipo?: string
          total_cop?: number | null
          total_usd?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prestamos: {
        Row: {
          created_at: string
          descripcion: string | null
          estado: string
          fecha: string
          id: string
          monto: number
          monto_pagado: number
          prestatario: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          estado?: string
          fecha: string
          id?: string
          monto?: number
          monto_pagado?: number
          prestatario: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          estado?: string
          fecha?: string
          id?: string
          monto?: number
          monto_pagado?: number
          prestatario?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      renta_config: {
        Row: {
          anio: number
          created_at: string
          id: string
          notas: string | null
          trm_cierre: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anio: number
          created_at?: string
          id?: string
          notas?: string | null
          trm_cierre?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          anio?: number
          created_at?: string
          id?: string
          notas?: string | null
          trm_cierre?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      renta_patrimonio: {
        Row: {
          anio: number
          categoria: string
          corte: string
          created_at: string
          descripcion: string
          id: string
          moneda: string
          naturaleza: string
          notas: string | null
          origen: string
          tasa_cambio: number | null
          updated_at: string
          user_id: string
          valor_cop: number
          valor_origen: number
        }
        ComputedFields: never
        Insert: {
          anio: number
          categoria: string
          corte: string
          created_at?: string
          descripcion?: string
          id?: string
          moneda?: string
          naturaleza: string
          notas?: string | null
          origen?: string
          tasa_cambio?: number | null
          updated_at?: string
          user_id: string
          valor_cop?: number
          valor_origen?: number
        }
        Update: {
          anio?: number
          categoria?: string
          corte?: string
          created_at?: string
          descripcion?: string
          id?: string
          moneda?: string
          naturaleza?: string
          notas?: string | null
          origen?: string
          tasa_cambio?: number | null
          updated_at?: string
          user_id?: string
          valor_cop?: number
          valor_origen?: number
        }
        Relationships: []
      }
      savings: {
        Row: {
          created_at: string
          descripcion: string | null
          fecha: string
          id: string
          monto: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          fecha: string
          id?: string
          monto: number
          user_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          fecha?: string
          id?: string
          monto?: number
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          created_at: string
          descripcion: string | null
          fecha_operacion: string
          id: string
          monto_usd: number
          precio_dolar_cop: number
          ticker: string | null
          tipo_operacion: string
          total_pesos_cop: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          fecha_operacion: string
          id?: string
          monto_usd: number
          precio_dolar_cop: number
          ticker?: string | null
          tipo_operacion: string
          total_pesos_cop: number
          user_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          fecha_operacion?: string
          id?: string
          monto_usd?: number
          precio_dolar_cop?: number
          ticker?: string | null
          tipo_operacion?: string
          total_pesos_cop?: number
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
