create table if not exists researcher_accounts (
  id text primary key,
  email text unique not null,
  full_name text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists researcher_sessions (
  token_hash text primary key,
  account_id text not null references researcher_accounts(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists researcher_sessions_account_id_idx on researcher_sessions (account_id);
create index if not exists researcher_sessions_expires_at_idx on researcher_sessions (expires_at);
