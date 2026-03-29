
-- Tabla de cuentas bancarias
CREATE TABLE public.bank_accounts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  nombre_banco text NOT NULL,
  tipo_cuenta text NOT NULL DEFAULT 'ahorros',
  moneda text NOT NULL DEFAULT 'COP',
  saldo_actual numeric NOT NULL DEFAULT 0,
  descripcion text,
  activa boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own accounts" ON public.bank_accounts FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own accounts" ON public.bank_accounts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own accounts" ON public.bank_accounts FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own accounts" ON public.bank_accounts FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Tabla de movimientos bancarios
CREATE TABLE public.bank_movements (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  account_id uuid NOT NULL REFERENCES public.bank_accounts(id) ON DELETE CASCADE,
  fecha date NOT NULL,
  tipo text NOT NULL,
  monto numeric NOT NULL,
  descripcion text,
  saldo_posterior numeric,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.bank_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own movements" ON public.bank_movements FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own movements" ON public.bank_movements FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own movements" ON public.bank_movements FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own movements" ON public.bank_movements FOR DELETE TO authenticated USING (auth.uid() = user_id);
