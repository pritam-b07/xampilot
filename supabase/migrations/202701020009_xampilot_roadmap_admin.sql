-- Dedicated app administrators; no automatic role grants and no access to individual workspaces.
begin;
create table if not exists public.xampilot_app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.xampilot_app_admins enable row level security;
revoke all on public.xampilot_app_admins from public, anon, authenticated;
create table if not exists public.xampilot_app_config (
  id integer primary key check (id=1),
  announcement text not null default '' check (length(announcement)<=500),
  forecast_enabled boolean not null default true,
  reminders_enabled boolean not null default true
);
insert into public.xampilot_app_config(id) values (1) on conflict do nothing;
alter table public.xampilot_app_config enable row level security;
revoke all on public.xampilot_app_config from public, anon, authenticated;
create or replace function public.xampilot_roadmap_status()
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare is_admin boolean; cfg jsonb; registered bigint; active bigint;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required' using errcode='42501'; end if;
  select exists(select 1 from public.xampilot_app_admins where user_id=(select auth.uid())) into is_admin;
  select to_jsonb(c)-'id' into cfg from public.xampilot_app_config c where c.id=1;
  if is_admin then
    select count(*) into registered from auth.users;
    select count(*) into active from public.mission_workspaces where updated_at>=now()-interval '30 days';
  end if;
  return jsonb_build_object('admin',is_admin,'config',cfg,'registered',registered,'active',active);
end
$$;
revoke all on function public.xampilot_roadmap_status() from public, anon, authenticated;
grant execute on function public.xampilot_roadmap_status() to authenticated;
create or replace function public.xampilot_roadmap_save_config(p_config jsonb)
returns void language plpgsql security definer set search_path=''
as $$
begin
  if (select auth.uid()) is null or not exists(select 1 from public.xampilot_app_admins where user_id=(select auth.uid())) then raise exception 'Administrator required' using errcode='42501'; end if;
  if jsonb_typeof(p_config->'forecast_enabled') is distinct from 'boolean' or jsonb_typeof(p_config->'reminders_enabled') is distinct from 'boolean' or coalesce(length(p_config->>'announcement'),0)>500 then raise exception 'Invalid configuration'; end if;
  update public.xampilot_app_config set announcement=coalesce(p_config->>'announcement',''),forecast_enabled=(p_config->>'forecast_enabled')::boolean,reminders_enabled=(p_config->>'reminders_enabled')::boolean where id=1;
end
$$;
revoke all on function public.xampilot_roadmap_save_config(jsonb) from public,anon,authenticated;
grant execute on function public.xampilot_roadmap_save_config(jsonb) to authenticated;
create or replace function public.xampilot_roadmap_save_pattern(p_id text,p_pattern jsonb)
returns void language plpgsql security definer set search_path=''
as $$
declare e text:=trim(p_pattern->>'exam'); st text:=trim(p_pattern->>'stage'); status_value text:=p_pattern->>'status'; source_value text:=trim(p_pattern->>'source'); url_value text:=coalesce(p_pattern->>'source_url',''); note_value text:=coalesce(p_pattern->>'note',''); q integer:=(p_pattern->>'total')::integer; points numeric:=(p_pattern->>'marks')::numeric; pn integer:=(p_pattern->>'penalty_numerator')::integer; pd integer:=(p_pattern->>'penalty_denominator')::integer; mins integer:=(p_pattern->>'duration')::integer; next_order integer;
begin
  if (select auth.uid()) is null or not exists(select 1 from public.xampilot_app_admins where user_id=(select auth.uid())) then raise exception 'Administrator required' using errcode='42501'; end if;
  if coalesce(length(e),0) not between 1 and 120 or coalesce(length(st),0) not between 1 and 120 or coalesce(length(source_value),0) not between 1 and 160 or length(note_value)>1000 or length(url_value)>2048 or (url_value<>'' and url_value !~ '^https://[^[:space:]]+$') or status_value is null or status_value not in ('pending','prior-cycle','confirmed') then raise exception 'Invalid pattern metadata'; end if;
  if status_value<>'pending' and (q is null or points is null or pn is null or pd is null or mins is null or url_value='') then raise exception 'Complete pattern and source required'; end if;
  if q not between 1 and 10000 or points not between 0.01 and 100 or pn not between 0 and 1000 or pd not between 1 and 1000 or mins not between 1 and 1440 then raise exception 'Invalid pattern limits'; end if;
  if p_id is null then
    select coalesce(max(sort_order),0)+1 into next_order from public.exam_patterns;
    insert into public.exam_patterns(id,exam,stage,total,marks,penalty_numerator,penalty_denominator,duration,source,source_url,status,note,sort_order)
    values(gen_random_uuid()::text,e,st,q,points,pn,pd,mins,source_value,url_value,status_value,note_value,next_order);
  else
    update public.exam_patterns set exam=e,stage=st,total=q,marks=points,penalty_numerator=pn,penalty_denominator=pd,duration=mins,source=source_value,source_url=url_value,status=status_value,note=note_value where id=p_id;
    if not found then raise exception 'Pattern not found'; end if;
  end if;
end
$$;
revoke all on function public.xampilot_roadmap_save_pattern(text,jsonb) from public,anon,authenticated;
grant execute on function public.xampilot_roadmap_save_pattern(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
