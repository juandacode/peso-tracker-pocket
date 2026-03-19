
CREATE TABLE public.income_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid NOT NULL,
  fecha date NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('ingreso', 'gasto')),
  categoria text NOT NULL,
  descripcion text,
  monto numeric NOT NULL,
  es_ingreso_pasivo boolean NOT NULL DEFAULT false
);

ALTER TABLE public.income_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own records" ON public.income_expenses
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own records" ON public.income_expenses
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own records" ON public.income_expenses
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own records" ON public.income_expenses
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX idx_income_expenses_user_id ON public.income_expenses(user_id);
CREATE INDEX idx_income_expenses_fecha ON public.income_expenses(fecha);
