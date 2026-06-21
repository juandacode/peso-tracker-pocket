ALTER TABLE public.bank_accounts ADD COLUMN IF NOT EXISTS es_pasivo boolean NOT NULL DEFAULT false;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS ticker text;