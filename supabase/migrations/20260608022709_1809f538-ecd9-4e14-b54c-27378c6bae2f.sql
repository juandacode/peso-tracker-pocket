CREATE TABLE public.savings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  fecha date NOT NULL,
  monto numeric NOT NULL,
  descripcion text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.savings TO authenticated;
GRANT ALL ON public.savings TO service_role;
ALTER TABLE public.savings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own savings" ON public.savings FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own savings" ON public.savings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own savings" ON public.savings FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own savings" ON public.savings FOR DELETE TO authenticated USING (auth.uid() = user_id);