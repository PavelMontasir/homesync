-- HomeSync Combined Schema (canonical source: supabase/migrations/001..003)
-- ============================================================
-- HomeSync — Initial Multi-Tenant Schema & Row Level Security
-- ============================================================

-- 1. PROFILES (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  avatar_url text,
  theme_preference text not null default 'light' check (theme_preference in ('light', 'dark', 'system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically create a profile row when a new user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. HOUSEHOLDS
create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  currency text not null default 'USD',
  locale text not null default 'en-US',
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. HOUSEHOLD MEMBERS
create table if not exists public.household_members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  joined_at timestamptz not null default now(),
  unique (household_id, user_id)
);

create index if not exists idx_household_members_user on public.household_members(user_id);
create index if not exists idx_household_members_household on public.household_members(household_id);

-- 4. HOUSEHOLD INVITATIONS
create table if not exists public.household_invitations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('admin', 'member')),
  token uuid not null default gen_random_uuid() unique,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'expired', 'revoked')),
  invited_by uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

-- 5. TASKS
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  description text,
  assigned_to uuid references public.profiles(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  due_date timestamptz,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'pending' check (status in ('pending', 'completed')),
  recurrence text not null default 'none' check (recurrence in ('none', 'daily', 'weekly', 'monthly')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tasks_household on public.tasks(household_id);
create index if not exists idx_tasks_assigned_to on public.tasks(assigned_to);

-- 6. EXPENSES (stored in integer minor units, e.g., cents)
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  category text not null default 'other' check (
    category in ('groceries', 'electricity', 'water', 'internet', 'rent', 'transportation', 'maintenance', 'entertainment', 'other')
  ),
  amount_cents integer not null check (amount_cents > 0),
  paid_by uuid not null references public.profiles(id) on delete restrict,
  expense_date date not null default current_date,
  split_type text not null default 'equal' check (split_type in ('equal', 'custom')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_expenses_household on public.expenses(household_id);

-- 7. EXPENSE SPLITS
create table if not exists public.expense_splits (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 0),
  is_settled boolean not null default false,
  unique (expense_id, user_id)
);

-- 8. BILLS
create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  category text not null default 'other' check (
    category in ('groceries', 'electricity', 'water', 'internet', 'rent', 'transportation', 'maintenance', 'entertainment', 'other')
  ),
  amount_cents integer not null check (amount_cents > 0),
  due_date date not null,
  status text not null default 'unpaid' check (status in ('unpaid', 'paid', 'overdue')),
  recurrence text not null default 'monthly' check (recurrence in ('none', 'weekly', 'monthly', 'yearly')),
  paid_at timestamptz,
  paid_by uuid references public.profiles(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bills_household on public.bills(household_id);

-- 9. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('task', 'bill', 'expense', 'household')),
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id, is_read);

-- ============================================================
-- SECURITY HELPER FUNCTIONS (Prevent RLS Infinite Recursion)
-- ============================================================
create or replace function public.is_household_member(p_household_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.household_members
    where household_id = p_household_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.has_household_role(p_household_id uuid, p_roles text[])
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.household_members
    where household_id = p_household_id
      and user_id = auth.uid()
      and role = any(p_roles)
  );
$$;

-- ============================================================
-- ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ============================================================
alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invitations enable row level security;
alter table public.tasks enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.bills enable row level security;
alter table public.notifications enable row level security;

-- PROFILES POLICIES
create policy "Users can view own profile and co-member profiles"
  on public.profiles for select
  using (
    id = auth.uid()
    or exists (
      select 1 from public.household_members hm1
      join public.household_members hm2 on hm1.household_id = hm2.household_id
      where hm1.user_id = auth.uid() and hm2.user_id = profiles.id
    )
  );

create policy "Users can update own profile"
  on public.profiles for update
  using (id = auth.uid());

-- HOUSEHOLDS POLICIES
create policy "Members can view their households"
  on public.households for select
  using (public.is_household_member(id) or created_by = auth.uid());

create policy "Authenticated users can create households"
  on public.households for insert
  with check (auth.uid() = created_by);

create policy "Owners and admins can update household"
  on public.households for update
  using (public.has_household_role(id, array['owner', 'admin']));

create policy "Only owners can delete household"
  on public.households for delete
  using (public.has_household_role(id, array['owner']));

-- HOUSEHOLD MEMBERS POLICIES
create policy "Members can view members of their households"
  on public.household_members for select
  using (public.is_household_member(household_id));

create policy "Creators or admins can add members"
  on public.household_members for insert
  with check (
    public.has_household_role(household_id, array['owner', 'admin'])
    or (
      user_id = auth.uid()
      and role = 'owner'
      and exists (
        select 1 from public.households
        where id = household_id and created_by = auth.uid()
      )
    )
  );

create policy "Owners and admins can update member roles"
  on public.household_members for update
  using (public.has_household_role(household_id, array['owner', 'admin']));

create policy "Owners/admins can remove members or users can leave"
  on public.household_members for delete
  using (
    public.has_household_role(household_id, array['owner', 'admin'])
    or user_id = auth.uid()
  );

-- HOUSEHOLD INVITATIONS POLICIES
create policy "Members can view household invitations"
  on public.household_invitations for select
  using (public.is_household_member(household_id));

create policy "Owners and admins can manage invitations"
  on public.household_invitations for all
  using (public.has_household_role(household_id, array['owner', 'admin']));

-- TASKS POLICIES
create policy "Members can view household tasks"
  on public.tasks for select
  using (public.is_household_member(household_id));

create policy "Members can create household tasks"
  on public.tasks for insert
  with check (public.is_household_member(household_id) and created_by = auth.uid());

create policy "Members can update household tasks"
  on public.tasks for update
  using (public.is_household_member(household_id));

create policy "Members can delete household tasks"
  on public.tasks for delete
  using (public.is_household_member(household_id));

-- EXPENSES & SPLITS POLICIES
create policy "Members can view household expenses"
  on public.expenses for select
  using (public.is_household_member(household_id));

create policy "Members can create household expenses"
  on public.expenses for insert
  with check (public.is_household_member(household_id));

create policy "Members can update household expenses"
  on public.expenses for update
  using (public.is_household_member(household_id));

create policy "Members can delete household expenses"
  on public.expenses for delete
  using (public.is_household_member(household_id));

create policy "Members can manage expense splits in their household"
  on public.expense_splits for all
  using (
    exists (
      select 1 from public.expenses e
      where e.id = expense_splits.expense_id
        and public.is_household_member(e.household_id)
    )
  );

-- BILLS POLICIES
create policy "Members can view household bills"
  on public.bills for select
  using (public.is_household_member(household_id));

create policy "Members can create household bills"
  on public.bills for insert
  with check (public.is_household_member(household_id) and created_by = auth.uid());

create policy "Members can update household bills"
  on public.bills for update
  using (public.is_household_member(household_id));

create policy "Members can delete household bills"
  on public.bills for delete
  using (public.is_household_member(household_id));

-- NOTIFICATIONS POLICIES
create policy "Users can view own notifications"
  on public.notifications for select
  using (user_id = auth.uid());

create policy "Users can update own notifications"
  on public.notifications for update
  using (user_id = auth.uid());

create policy "Members can create notifications in their household"
  on public.notifications for insert
  with check (public.is_household_member(household_id));

-- Grant schema and table access to logged-in Supabase users.
-- Row Level Security (RLS) still strictly enforces household isolation on every query.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant execute on function public.is_household_member(uuid) to authenticated;
grant execute on function public.has_household_role(uuid, text[]) to authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;

-- Securely accept a household invitation by token without exposing invitations publicly.
create or replace function public.accept_household_invitation(p_token uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite record;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'You must be signed in to accept an invitation.';
  end if;

  select * into v_invite
  from public.household_invitations
  where token = p_token
    and status = 'pending'
    and expires_at > now()
  limit 1;

  if not found then
    raise exception 'This invitation is invalid or has expired.';
  end if;

  insert into public.household_members (household_id, user_id, role)
  values (v_invite.household_id, v_user_id, v_invite.role)
  on conflict (household_id, user_id) do nothing;

  update public.household_invitations
  set status = 'accepted'
  where id = v_invite.id;

  return v_invite.household_id;
end;
$$;

revoke all on function public.accept_household_invitation(uuid) from public, anon;
grant execute on function public.accept_household_invitation(uuid) to authenticated;

