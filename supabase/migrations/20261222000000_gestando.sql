-- Gestando: dados de uma gestação compartilhados apenas entre os membros (mãe e parceria).
-- Segurança: Row Level Security em todas as tabelas; criação/entrada só via funções.

create table public.gestando_pregnancies (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique
    default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  created_by uuid not null references auth.users (id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now()
);

create table public.gestando_members (
  pregnancy_id uuid not null references public.gestando_pregnancies (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('mae', 'parceria')),
  joined_at timestamptz not null default now(),
  primary key (pregnancy_id, user_id)
);

create table public.gestando_docs (
  pregnancy_id uuid not null references public.gestando_pregnancies (id) on delete cascade,
  key text not null check (char_length(key) between 1 and 200),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid() references auth.users (id) on delete set null,
  primary key (pregnancy_id, key)
);

alter table public.gestando_pregnancies enable row level security;
alter table public.gestando_members enable row level security;
alter table public.gestando_docs enable row level security;

-- Projetos novos do Supabase não expõem tabelas à API automaticamente: concede só o necessário.
revoke all on public.gestando_pregnancies, public.gestando_members, public.gestando_docs from anon;
grant select on public.gestando_pregnancies, public.gestando_members to authenticated;
grant select, insert, update, delete on public.gestando_docs to authenticated;

create or replace function public.gestando_is_member(p_pregnancy uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.gestando_members m
    where m.pregnancy_id = p_pregnancy and m.user_id = auth.uid()
  );
$$;

create policy "membros veem a gestação" on public.gestando_pregnancies
  for select to authenticated using (public.gestando_is_member(id));

create policy "membros veem os membros" on public.gestando_members
  for select to authenticated using (public.gestando_is_member(pregnancy_id));

create policy "membros leem documentos" on public.gestando_docs
  for select to authenticated using (public.gestando_is_member(pregnancy_id));
create policy "membros criam documentos" on public.gestando_docs
  for insert to authenticated with check (public.gestando_is_member(pregnancy_id));
create policy "membros atualizam documentos" on public.gestando_docs
  for update to authenticated
  using (public.gestando_is_member(pregnancy_id)) with check (public.gestando_is_member(pregnancy_id));
create policy "membros apagam documentos" on public.gestando_docs
  for delete to authenticated using (public.gestando_is_member(pregnancy_id));

create or replace function public.gestando_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

create trigger gestando_docs_touch before insert or update on public.gestando_docs
  for each row execute function public.gestando_touch();

-- Cria uma gestação e torna o usuário atual membro dela.
create or replace function public.gestando_create_pregnancy(p_role text)
returns public.gestando_pregnancies
language plpgsql security definer set search_path = ''
as $$
declare
  result public.gestando_pregnancies;
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  insert into public.gestando_pregnancies default values returning * into result;
  insert into public.gestando_members (pregnancy_id, user_id, role) values (result.id, auth.uid(), p_role);
  return result;
end;
$$;

-- Entra em uma gestação existente pelo código do convite (máximo de 2 membros).
create or replace function public.gestando_join_pregnancy(p_code text, p_role text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  target uuid;
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  select id into target from public.gestando_pregnancies where invite_code = upper(trim(p_code));
  if target is null then raise exception 'convite inválido'; end if;
  if (select count(*) from public.gestando_members where pregnancy_id = target) >= 2
     and not public.gestando_is_member(target) then
    raise exception 'esta gestação já tem dois membros';
  end if;
  insert into public.gestando_members (pregnancy_id, user_id, role)
    values (target, auth.uid(), p_role) on conflict do nothing;
  return target;
end;
$$;

revoke all on function public.gestando_create_pregnancy(text) from public, anon;
revoke all on function public.gestando_join_pregnancy(text, text) from public, anon;
grant execute on function public.gestando_create_pregnancy(text) to authenticated;
grant execute on function public.gestando_join_pregnancy(text, text) to authenticated;

alter publication supabase_realtime add table public.gestando_docs;
