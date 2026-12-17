begin;

create table if not exists beco_promocoes.donos (
  usuario uuid primary key references auth.users(id) on delete cascade
);
alter table beco_promocoes.donos enable row level security;
revoke all on beco_promocoes.donos from public, anon, authenticated;

do $$
declare
  dono_id uuid;
begin
  select id into strict dono_id from public.contas where lower(nick) = 'frango';
  if exists (select 1 from beco_promocoes.donos where usuario <> dono_id) then
    raise exception 'Já existe um dono diferente no projeto';
  end if;
  insert into beco_promocoes.donos (usuario) values (dono_id) on conflict do nothing;
  insert into beco_promocoes.administradores (usuario) values (dono_id) on conflict do nothing;
end;
$$;

create or replace function beco_promocoes.e_dono()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from beco_promocoes.donos where usuario = auth.uid()) $$;
revoke all on function beco_promocoes.e_dono() from public, anon, authenticated;

create or replace function public.beco_codigos_estado()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'dono', beco_promocoes.e_dono(),
    'admin', beco_promocoes.e_adm(),
    'influencer', beco_promocoes.e_inf(),
    'moedas', coalesce(sum(r.moedas), 0),
    'pranchas', coalesce(sum(r.pranchas), 0),
    'skins', coalesce(array_agg(distinct r.skin order by r.skin) filter (where r.skin is not null), '{}'),
    'prancha_yatta', coalesce(bool_or(c.prancha_yatta), false)
  )
  from beco_promocoes.resgates r join beco_promocoes.codigos c using (codigo)
  where r.usuario = auth.uid();
$$;

create or replace function public.beco_key_criar(p_cargo text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  k text;
begin
  if not beco_promocoes.e_adm() then return 'sem_permissao'; end if;
  if p_cargo is null or p_cargo not in ('adm', 'influencer') then return 'invalido'; end if;
  if p_cargo = 'adm' and not beco_promocoes.e_dono() then return 'sem_permissao'; end if;

  k := (case p_cargo when 'adm' then 'ADM-' else 'INF-' end)
       || upper(substr(replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 12));
  insert into beco_promocoes.keys (chave, cargo, criada_por) values (k, p_cargo, auth.uid());
  return k;
end;
$$;

create or replace function public.beco_cargo_tirar(p_nick text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  u uuid;
begin
  if not beco_promocoes.e_dono() then return 'sem_permissao'; end if;
  select id into u from public.contas where lower(nick) = lower(btrim(p_nick));
  if u is null then return 'nao_achou'; end if;
  if exists (select 1 from beco_promocoes.donos where usuario = u) then return 'invalido'; end if;

  delete from beco_promocoes.administradores where usuario = u;
  delete from beco_promocoes.influencers where usuario = u;
  return 'ok';
end;
$$;

-- Keep the deployed redemption checks and also reject unused ADM keys issued by non-owners.
do $$
declare
  definition text := pg_get_functiondef('public.beco_codigo_resgatar(text)'::regprocedure);
  original text := $fragment$if chave_cargo.cargo = 'adm' then$fragment$;
  updated text := $fragment$if chave_cargo.cargo = 'adm' then
      if not exists (select 1 from beco_promocoes.donos where usuario = chave_cargo.criada_por) then
        return jsonb_build_object('status', 'invalido');
      end if;$fragment$;
begin
  if position(updated in definition) > 0 then return; end if;
  if position(original in definition) = 0 then
    raise exception 'Verifique a função beco_codigo_resgatar antes de aplicar a migração';
  end if;
  execute replace(definition, original, updated);
end;
$$;

commit;
