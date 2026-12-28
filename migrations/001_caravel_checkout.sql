create table if not exists orders (
  id text primary key,
  request_key text not null unique,
  customer_name text not null,
  customer_email text not null,
  shipping_address text not null,
  customer_note text not null default '',
  items jsonb not null,
  total_cents integer not null,
  currency text not null default 'USD',
  status text not null default 'awaiting_payment',
  ruo_acknowledged_at timestamptz not null,
  caravel_checkout_id text,
  caravel_checkout_url text,
  caravel_merchant_id text,
  payout_tx_hash text,
  test boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_caravel_checkout_id_idx on orders (caravel_checkout_id);

create table if not exists caravel_merchants (
  site_url text not null,
  payout_address text not null,
  merchant_id text not null,
  secret text not null,
  created_at timestamptz not null default now(),
  primary key (site_url, payout_address)
);

create unique index if not exists caravel_merchants_merchant_id_idx on caravel_merchants (merchant_id);

create table if not exists caravel_webhook_events (
  id text primary key,
  event_type text not null,
  checkout_id text,
  processed_at timestamptz not null default now()
);
