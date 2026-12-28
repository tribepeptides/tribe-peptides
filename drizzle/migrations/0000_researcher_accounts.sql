-- Researcher accounts: verification profiles and admin roles

create type public.app_role as enum ('admin', 'researcher');

-- Roles live in their own table so privileges can never be edited by the account owner.
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

create policy "Researchers can view their own roles"
  on public.user_roles for select to authenticated
  using (auth.uid() = user_id);

-- Security definer helper so admin checks never recurse into RLS.
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  role text not null default '',
  researcher_type text not null default 'laboratory'
    check (researcher_type in ('laboratory', 'institution', 'independent')),
  institution text not null default '',
  research_scope text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  review_note text not null default '',
  reviewed_at timestamptz,
  reviewed_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

create index profiles_status_idx on public.profiles (status, created_at desc);

create policy "Researchers can view their own profile"
  on public.profiles for select to authenticated
  using (auth.uid() = user_id);

create policy "Researchers can submit their own verification"
  on public.profiles for insert to authenticated
  with check (auth.uid() = user_id and status <> 'approved');

create policy "Researchers can edit their own verification while it is not approved"
  on public.profiles for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and status <> 'approved');

create policy "Admins can view all researcher profiles"
  on public.profiles for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can review researcher profiles"
  on public.profiles for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));