begin;

alter table beco_promocoes.codigos
  add column if not exists skin smallint check (skin between 1 and 6);
alter table beco_promocoes.resgates
  add column if not exists skin smallint check (skin between 1 and 6);

alter table beco_promocoes.codigos drop constraint if exists codigos_check;
alter table beco_promocoes.codigos
  add constraint codigos_tem_premio check (moedas > 0 or pranchas > 0 or skin is not null);

create or replace function public.beco_codigos_estado()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'admin', exists (
      select 1 from beco_promocoes.administradores where usuario = auth.uid()
    ),
    'moedas', coalesce(sum(moedas), 0),
    'pranchas', coalesce(sum(pranchas), 0),
    'skins', coalesce(array_agg(distinct skin order by skin) filter (where skin is not null), '{}')
  )
  from beco_promocoes.resgates where usuario = auth.uid();
$$;

create or replace function public.beco_codigo_criar(p_codigo text, p_moedas integer, p_pranchas integer, p_skin integer)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  chave text := pg_catalog.upper(pg_catalog.btrim(p_codigo));
begin
  if not exists (select 1 from beco_promocoes.administradores where usuario = auth.uid()) then
    return 'sem_permissao';
  end if;
  if chave is null or chave !~ '^[A-Z0-9_-]{4,24}$'
     or p_moedas is null or p_moedas not between 0 and 100000
     or p_pranchas is null or p_pranchas not between 0 and 1000
     or p_skin not between 1 and 6
     or (p_moedas + p_pranchas = 0 and p_skin is null) then
    return 'invalido';
  end if;

  insert into beco_promocoes.codigos (codigo, moedas, pranchas, skin)
    values (chave, p_moedas, p_pranchas, p_skin) on conflict do nothing;
  if not found then
    return 'ja_existe';
  end if;
  return 'criado';
end;
$$;

create or replace function public.beco_codigo_criar(p_codigo text, p_moedas integer, p_pranchas integer)
returns text
language sql security invoker set search_path = ''
as $$
  select public.beco_codigo_criar(p_codigo, p_moedas, p_pranchas, null::integer);
$$;

revoke all on function public.beco_codigo_criar(text, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.beco_codigo_criar(text, integer, integer, integer) to authenticated;

create or replace function public.beco_codigo_resgatar(p_codigo text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  jogador uuid := auth.uid();
  premio beco_promocoes.codigos%rowtype;
  situacao text;
begin
  if jogador is null then
    return pg_catalog.jsonb_build_object('status', 'sem_conta');
  end if;
  select * into premio from beco_promocoes.codigos
    where codigo = pg_catalog.upper(pg_catalog.btrim(p_codigo));
  if not found then
    return pg_catalog.jsonb_build_object('status', 'invalido');
  end if;

  insert into beco_promocoes.resgates (usuario, codigo, moedas, pranchas, skin)
    values (jogador, premio.codigo, premio.moedas, premio.pranchas, premio.skin) on conflict do nothing;
  situacao := case when found then 'resgatado' else 'ja_resgatado' end;
  return public.beco_codigos_estado() || pg_catalog.jsonb_build_object(
    'status', situacao, 'premio_moedas', premio.moedas, 'premio_pranchas', premio.pranchas, 'premio_skin', premio.skin
  );
end;
$$;

commit;
