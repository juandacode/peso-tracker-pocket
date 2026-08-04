CREATE TABLE public.renta_patrimonio (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  anio integer NOT NULL,
  corte text NOT NULL CHECK (corte IN ('inicial','final')),
  naturaleza text NOT NULL CHECK (naturaleza IN ('activo','pasivo')),
  categoria text NOT NULL,
  descripcion text NOT NULL DEFAULT '',
  moneda text NOT NULL DEFAULT 'COP' CHECK (moneda IN ('COP','USD')),
  valor_origen numeric NOT NULL DEFAULT 0,
  tasa_cambio numeric,
  valor_cop numeric NOT NULL DEFAULT 0,
  origen text NOT NULL DEFAULT 'manual' CHECK (origen IN ('manual','app')),
  notas text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.renta_patrimonio TO authenticated;
GRANT ALL ON public.renta_patrimonio TO service_role;
ALTER TABLE public.renta_patrimonio ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own patrimonio" ON public.renta_patrimonio FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own patrimonio" ON public.renta_patrimonio FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own patrimonio" ON public.renta_patrimonio FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own patrimonio" ON public.renta_patrimonio FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX idx_renta_patrimonio_user_anio ON public.renta_patrimonio (user_id, anio, corte);

CREATE TABLE public.renta_config (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  anio integer NOT NULL,
  trm_cierre numeric,
  notas text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (user_id, anio)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.renta_config TO authenticated;
GRANT ALL ON public.renta_config TO service_role;
ALTER TABLE public.renta_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own renta config" ON public.renta_config FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own renta config" ON public.renta_config FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own renta config" ON public.renta_config FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own renta config" ON public.renta_config FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_renta_patrimonio_updated_at BEFORE UPDATE ON public.renta_patrimonio FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_renta_config_updated_at BEFORE UPDATE ON public.renta_config FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
