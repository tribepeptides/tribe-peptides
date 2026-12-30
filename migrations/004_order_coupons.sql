alter table orders add column if not exists coupon_code text;
alter table orders add column if not exists discount_cents integer not null default 0;
