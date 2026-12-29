alter table orders add column if not exists fulfillment_status text not null default 'new';
alter table orders add column if not exists tracking_number text not null default '';
alter table orders add column if not exists owner_note text not null default '';
alter table orders add column if not exists alert_sent_at timestamptz;
