ALTER TABLE public.orders ADD COLUMN customer_user_id uuid;
ALTER TABLE public.orders ADD COLUMN source text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','request'));
ALTER TABLE public.orders ADD COLUMN customer_note text NOT NULL DEFAULT '';
ALTER TABLE public.orders ADD COLUMN request_key uuid UNIQUE;
CREATE POLICY "Researchers can read own order requests" ON public.orders FOR SELECT TO authenticated USING (customer_user_id = auth.uid());
CREATE POLICY "Researchers can submit order requests" ON public.orders FOR INSERT TO authenticated WITH CHECK (customer_user_id = auth.uid() AND created_by = auth.uid() AND source = 'request' AND status = 'new' AND payment_status = 'unpaid' AND total_cents = 0 AND owner_note = '' AND tracking_number = '' AND EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND status = 'approved'));