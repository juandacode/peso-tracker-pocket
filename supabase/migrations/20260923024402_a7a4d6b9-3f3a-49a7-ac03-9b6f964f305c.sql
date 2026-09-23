CREATE TABLE public.prestamos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  fecha DATE NOT NULL,
  prestatario TEXT NOT NULL,
  descripcion TEXT,
  monto NUMERIC NOT NULL DEFAULT 0,
  monto_pagado NUMERIC NOT NULL DEFAULT 0,
  estado TEXT NOT NULL DEFAULT 'pendiente',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prestamos TO authenticated;
GRANT ALL ON public.prestamos TO service_role;
ALTER TABLE public.prestamos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own loans" ON public.prestamos FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own loans" ON public.prestamos FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own loans" ON public.prestamos FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own loans" ON public.prestamos FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER update_prestamos_updated_at BEFORE UPDATE ON public.prestamos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();