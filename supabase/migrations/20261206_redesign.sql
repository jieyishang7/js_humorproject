-- Dec 2026 redesign: swap a pick, "Been there", and "Plan my evening".

-- 1. ✕ Swap hides one pick instead of deleting it (votes and photos stay).
alter table public.captions add column if not exists hidden boolean not null default false;
grant update (hidden) on public.captions to authenticated;
drop policy if exists "Authors can hide their own spots" on public.captions;
create policy "Authors can hide their own spots" on public.captions
  for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());

-- 2. My list: "Want to go" vs "Been there".
alter table public.saved_spots add column if not exists visited_at timestamptz;
grant update (visited_at) on public.saved_spots to authenticated;

-- 3. Plan my evening: 2-3 stops in order, made by the AI.
create table if not exists public.evening_plans (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  request_id bigint references public.spot_requests (id) on delete set null,
  title text not null,
  when_label text,
  stops jsonb not null,
  summary jsonb,
  created_at timestamptz not null default now()
);
alter table public.evening_plans enable row level security;
grant select, insert, update, delete on public.evening_plans to authenticated;
drop policy if exists "Members manage their own evening plans" on public.evening_plans;
create policy "Members manage their own evening plans" on public.evening_plans
  for all to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());
