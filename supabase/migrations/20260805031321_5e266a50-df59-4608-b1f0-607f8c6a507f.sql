CREATE TABLE public.investment_positions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  fecha date NOT NULL,
  ticker text NOT NULL,
  nombre text,
  tipo text NOT NULL DEFAULT 'compra',
  acciones numeric NOT NULL DEFAULT 0,
  precio_accion_usd numeric NOT NULL DEFAULT 0,
  total_usd numeric NOT NULL DEFAULT 0,
  comision_usd numeric NOT NULL DEFAULT 0,
  tasa_cop numeric,
  total_cop numeric,
  notas text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.investment_positions TO authenticated;
GRANT ALL ON public.investment_positions TO service_role;

ALTER TABLE public.investment_positions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own positions" ON public.investment_positions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own positions" ON public.investment_positions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own positions" ON public.investment_positions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own positions" ON public.investment_positions FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX idx_investment_positions_user_fecha ON public.investment_positions (user_id, fecha DESC);

CREATE TRIGGER update_investment_positions_updated_at
BEFORE UPDATE ON public.investment_positions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();