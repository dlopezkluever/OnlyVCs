-- ============================================================
-- Phase 2: Content tables (posts, reactions, comments, bmc)
-- ============================================================

-- Posts table (created by founders)
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references public.profiles(id) on delete cascade,
  content_type text not null check (content_type in ('text', 'image', 'video')),
  text_content text,
  media_url text,
  created_at timestamptz not null default now()
);

-- Reactions table (any authenticated user can react to posts)
create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction_type text not null check (reaction_type in ('interested', 'bullish', 'watching')),
  created_at timestamptz not null default now(),
  unique (post_id, user_id, reaction_type)
);

-- Comments table (threaded: parent_id null = top-level, one level of replies)
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- BMC table (Business Model Canvas, one per founder)
create table public.bmc (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references public.profiles(id) on delete cascade,
  problem text,
  solution text,
  key_partners text,
  key_activities text,
  value_propositions text,
  customer_relationships text,
  customer_segments text,
  channels text,
  revenue_streams text,
  cost_structure text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (founder_id)
);

-- ── Indexes ──

create index idx_posts_created_at on public.posts (created_at desc);
create index idx_posts_founder_id on public.posts (founder_id);
create index idx_reactions_post_id on public.reactions (post_id);
create index idx_comments_post_id on public.comments (post_id);
create index idx_comments_parent_id on public.comments (parent_id);

-- ── Enable RLS ──

alter table public.posts enable row level security;
alter table public.reactions enable row level security;
alter table public.comments enable row level security;
alter table public.bmc enable row level security;

-- ── RLS policies: posts ──

create policy "Authenticated users can read all posts"
  on public.posts for select
  to authenticated
  using (true);

create policy "Founders can create posts"
  on public.posts for insert
  to authenticated
  with check (
    founder_id = auth.uid()
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'founder'
    )
  );

create policy "Founders can delete their own posts"
  on public.posts for delete
  to authenticated
  using (founder_id = auth.uid());

-- ── RLS policies: reactions ──

create policy "Authenticated users can read all reactions"
  on public.reactions for select
  to authenticated
  using (true);

create policy "Authenticated users can add reactions"
  on public.reactions for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users can remove their own reactions"
  on public.reactions for delete
  to authenticated
  using (user_id = auth.uid());

-- ── RLS policies: comments ──

create policy "Authenticated users can read all comments"
  on public.comments for select
  to authenticated
  using (true);

create policy "Authenticated users can add comments"
  on public.comments for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users can delete their own comments"
  on public.comments for delete
  to authenticated
  using (user_id = auth.uid());

-- ── RLS policies: bmc ──

create policy "Authenticated users can read all BMCs"
  on public.bmc for select
  to authenticated
  using (true);

create policy "Founders can create their own BMC"
  on public.bmc for insert
  to authenticated
  with check (founder_id = auth.uid());

create policy "Founders can update their own BMC"
  on public.bmc for update
  to authenticated
  using (founder_id = auth.uid())
  with check (founder_id = auth.uid());

-- ── Triggers ──

create trigger bmc_updated_at
  before update on public.bmc
  for each row execute function public.handle_updated_at();

-- ── Storage: posts bucket (for image uploads) ──

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'posts',
  'posts',
  true,
  10485760,  -- 10MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

create policy "Anyone can view post images"
  on storage.objects for select
  using (bucket_id = 'posts');

create policy "Authenticated users can upload post images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'posts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own post images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'posts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own post images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'posts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ── Enable Realtime for posts table ──

alter publication supabase_realtime add table public.posts;
