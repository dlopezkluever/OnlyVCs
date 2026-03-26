-- Create profiles table (shared across all roles)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  role text not null check (role in ('founder', 'vc')),
  display_name text,
  avatar_url text,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create founder_profiles table
create table public.founder_profiles (
  id uuid references public.profiles(id) on delete cascade primary key,
  startup_name text not null default '',
  tagline text,
  industry text[] not null default '{}',
  funding_stage text check (funding_stage in ('pre-seed', 'seed', 'series-a', 'series-b+')),
  target_raise bigint not null default 0,
  total_raised bigint not null default 0,
  phone_number text,
  pitch_deck_url text,
  demo_url text,
  heat_score integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create vc_profiles table
create table public.vc_profiles (
  id uuid references public.profiles(id) on delete cascade primary key,
  fund_name text not null default '',
  check_size_min bigint not null default 0,
  check_size_max bigint not null default 0,
  investment_thesis text,
  portfolio_companies text[] not null default '{}',
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.founder_profiles enable row level security;
alter table public.vc_profiles enable row level security;

-- RLS policies for profiles
create policy "Authenticated users can read all profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- RLS policies for founder_profiles
create policy "Authenticated users can read all founder profiles"
  on public.founder_profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own founder profile"
  on public.founder_profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own founder profile"
  on public.founder_profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- RLS policies for vc_profiles
create policy "Authenticated users can read all vc profiles"
  on public.vc_profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own vc profile"
  on public.vc_profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own vc profile"
  on public.vc_profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger founder_profiles_updated_at
  before update on public.founder_profiles
  for each row execute function public.handle_updated_at();

create trigger vc_profiles_updated_at
  before update on public.vc_profiles
  for each row execute function public.handle_updated_at();
