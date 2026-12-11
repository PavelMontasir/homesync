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
