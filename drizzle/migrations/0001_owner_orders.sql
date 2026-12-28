CREATE TABLE public.orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 order_number bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
 customer_name text NOT NULL,
 customer_email text NOT NULL,
 shipping_address text NOT NULL DEFAULT '',
 items jsonb NOT NULL DEFAULT '[]'::jsonb,
 total_cents integer NOT NULL DEFAULT 0 CHECK (total_cents >= 0),
 currency text NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD','CAD')),
 status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','processing','shipped','cancelled')),
 payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','paid','refunded')),
 tracking_number text NOT NULL DEFAULT '',
 owner_note text NOT NULL DEFAULT '',
 created_by uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.orders_order_number_seq TO authenticated, service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can read orders" ON public.orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owners can record orders" ON public.orders FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin') AND created_by = auth.uid());
CREATE POLICY "Owners can review orders" ON public.orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX orders_created_at_idx ON public.orders(created_at DESC);