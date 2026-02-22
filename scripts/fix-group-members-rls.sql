begin;

create or replace function public.is_group_member(target_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.group_members gm
    where gm.group_id = target_group_id
      and gm.user_id = auth.uid()
  );
$$;

create or replace function public.is_group_owner(target_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.groups g
    where g.id = target_group_id
      and g.created_by = auth.uid()
  );
$$;

revoke all on function public.is_group_member(uuid) from public;
grant execute on function public.is_group_member(uuid) to authenticated;

revoke all on function public.is_group_owner(uuid) from public;
grant execute on function public.is_group_owner(uuid) to authenticated;

drop policy if exists "Members can view group members" on public.group_members;
create policy "Members can view group members"
  on public.group_members
  for select
  using (public.is_group_member(group_id));

drop policy if exists "Owners can remove members" on public.group_members;
create policy "Owners can remove members"
  on public.group_members
  for delete
  using (public.is_group_owner(group_id) or user_id = auth.uid());

drop policy if exists "Members can view their groups" on public.groups;
create policy "Members can view their groups"
  on public.groups
  for select
  using (created_by = auth.uid() or public.is_group_member(id));

commit;
