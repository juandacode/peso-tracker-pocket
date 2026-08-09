ALTER TABLE public.income_expenses
  ADD COLUMN IF NOT EXISTS clasificacion_fiscal text NOT NULL DEFAULT 'no_definido',
  ADD COLUMN IF NOT EXISTS es_de_terceros boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS retencion numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS soporte_ref text;

ALTER TABLE public.bank_accounts
  ADD COLUMN IF NOT EXISTS es_tarjeta_credito boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS cupo_total numeric,
  ADD COLUMN IF NOT EXISTS cuenta_pago_id uuid REFERENCES public.bank_accounts(id) ON DELETE SET NULL;

ALTER TABLE public.bank_movements
  ADD COLUMN IF NOT EXISTS clasificacion text NOT NULL DEFAULT 'personal',
  ADD COLUMN IF NOT EXISTS es_conciliado boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS soporte_ref text,
  ADD COLUMN IF NOT EXISTS titular_tercero text;