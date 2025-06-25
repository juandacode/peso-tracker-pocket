
-- Enable RLS
ALTER TABLE IF EXISTS public.transactions ENABLE ROW LEVEL SECURITY;

-- Create transactions table
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    fecha_operacion DATE NOT NULL,
    descripcion TEXT,
    tipo_operacion TEXT NOT NULL CHECK (tipo_operacion IN ('compra', 'retiro')),
    monto_usd NUMERIC(15,2) NOT NULL,
    precio_dolar_cop NUMERIC(15,2) NOT NULL,
    total_pesos_cop NUMERIC(15,2) NOT NULL
);

-- Create RLS policies
CREATE POLICY "Users can insert their own transactions" ON public.transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own transactions" ON public.transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own transactions" ON public.transactions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transactions" ON public.transactions
    FOR DELETE USING (auth.uid() = user_id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS transactions_user_id_idx ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS transactions_fecha_operacion_idx ON public.transactions(fecha_operacion);
