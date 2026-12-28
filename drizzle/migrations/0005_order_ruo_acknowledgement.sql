ALTER TABLE public.orders ADD COLUMN ruo_acknowledged_at timestamptz;

CREATE OR REPLACE FUNCTION public.require_order_ruo_ack()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.ruo_acknowledged_at IS NULL THEN
    RAISE EXCEPTION 'Research-use-only acknowledgement is required for every order.';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER orders_require_ruo_ack BEFORE INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.require_order_ruo_ack();