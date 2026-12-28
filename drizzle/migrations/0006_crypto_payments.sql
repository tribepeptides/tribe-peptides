ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS crypto_invoice_id text NOT NULL DEFAULT '';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS crypto_payment_id text NOT NULL DEFAULT '';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS crypto_payment_status text NOT NULL DEFAULT '';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS crypto_pay_currency text NOT NULL DEFAULT '';