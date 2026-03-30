-- ============================================================
-- Phase 3: Offers table (VC -> Founder investment offers)
-- ============================================================

-- Offers table
create table public.offers (
  id            uuid primary key default gen_random_uuid(),
  vc_id         uuid not null references public.vc_profiles(id) on delete cascade,
  founder_id    uuid not null references public.founder_profiles(id) on delete cascade,
  status        text not null default 'pending'
                  check (status in ('pending', 'accepted', 'declined')),

  -- Step 1: Investment amount
  amount        bigint not null check (amount > 0),

  -- Step 2: Deal structure
  deal_type     text not null
                  check (deal_type in ('equity', 'cash-equity-hybrid', 'royalty', 'contingent', 'safe', 'convertible')),
  equity_percent          numeric check (equity_percent >= 0 and equity_percent <= 100),
  cash_amount             bigint  check (cash_amount >= 0),
  repayment_cap           bigint  check (repayment_cap >= 0),
  revenue_share_percent   numeric check (revenue_share_percent >= 0 and revenue_share_percent <= 100),
  milestone_description   text,
  trigger_condition       text,
  valuation_cap           bigint  check (valuation_cap > 0),
  discount_rate           numeric check (discount_rate >= 0 and discount_rate <= 100),

  -- Step 3: Meeting proposal
  meeting_slot_1    timestamptz,
  meeting_slot_2    timestamptz,
  meeting_slot_3    timestamptz,
  meeting_location  text,
  personal_note     text,

  -- Metadata
  is_read       boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ── Indexes ──

create index idx_offers_founder_id_status on public.offers (founder_id, status);
create index idx_offers_vc_id_status on public.offers (vc_id, status);
create index idx_offers_created_at on public.offers (created_at desc);

-- Prevent duplicate pending offers from the same VC to the same founder
create unique index idx_offers_unique_pending
  on public.offers (vc_id, founder_id)
  where (status = 'pending');

-- ── Enable RLS ──

alter table public.offers enable row level security;

-- ── RLS policies: offers ──

create policy "VCs can insert offers"
  on public.offers for insert
  to authenticated
  with check (
    vc_id = auth.uid()
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'vc'
    )
  );

create policy "Users can read their own offers"
  on public.offers for select
  to authenticated
  using (
    vc_id = auth.uid() or founder_id = auth.uid()
  );

-- No UPDATE or DELETE policies: all status mutations go through
-- SECURITY DEFINER functions (accept_offer / decline_offer)

-- ── Trigger ──

create trigger offers_updated_at
  before update on public.offers
  for each row execute function public.handle_updated_at();

-- ── Functions ──

-- Accept an offer: verify ownership + pending status, update status,
-- increment founder_profiles.total_raised atomically
create or replace function public.accept_offer(offer_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_founder_id uuid;
  v_status text;
  v_amount bigint;
begin
  -- Lock the row to prevent concurrent accept/decline race conditions
  select founder_id, status, amount
    into v_founder_id, v_status, v_amount
    from offers
    where id = offer_id
    for update;

  -- Offer must exist
  if v_founder_id is null then
    raise exception 'Offer not found'
      using errcode = 'P0002';
  end if;

  -- Caller must be the founder
  if v_founder_id != auth.uid() then
    raise exception 'Not authorized: you are not the founder for this offer'
      using errcode = '42501';
  end if;

  -- Offer must be pending
  if v_status != 'pending' then
    raise exception 'Offer is not pending (current status: %)', v_status
      using errcode = 'P0001';
  end if;

  -- Atomically update the offer
  update offers
    set status = 'accepted',
        is_read = true
    where id = offer_id;

  -- Increment founder's total_raised
  update founder_profiles
    set total_raised = total_raised + v_amount
    where id = v_founder_id;
end;
$$;

-- Decline an offer: verify ownership + pending status, update status
create or replace function public.decline_offer(offer_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_founder_id uuid;
  v_status text;
begin
  -- Lock the row to prevent concurrent accept/decline race conditions
  select founder_id, status
    into v_founder_id, v_status
    from offers
    where id = offer_id
    for update;

  -- Offer must exist
  if v_founder_id is null then
    raise exception 'Offer not found'
      using errcode = 'P0002';
  end if;

  -- Caller must be the founder
  if v_founder_id != auth.uid() then
    raise exception 'Not authorized: you are not the founder for this offer'
      using errcode = '42501';
  end if;

  -- Offer must be pending
  if v_status != 'pending' then
    raise exception 'Offer is not pending (current status: %)', v_status
      using errcode = 'P0001';
  end if;

  -- Update the offer
  update offers
    set status = 'declined'
    where id = offer_id;
end;
$$;

-- ── Enable Realtime ──

alter publication supabase_realtime add table public.offers;
