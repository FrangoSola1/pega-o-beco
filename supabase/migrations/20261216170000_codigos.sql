begin;

create schema if not exists beco_promocoes;
revoke all on schema beco_promocoes from public, anon, authenticated;

create table if not exists beco_promocoes.administradores (
  usuario uuid primary key references auth.users(id) on delete cascade
);

create table if not exists beco_promocoes.codigos (
  codigo text primary key check (codigo ~ '^[A-Z0-9_-]{4,24}$'),
  moedas integer not null check (moedas between 0 and 100000),
  pranchas integer not null check (pranchas between 0 and 1000),
  check (moedas > 0 or pranchas > 0)
);

create table if not exists beco_promocoes.resgates (
  usuario uuid references auth.users(id) on delete cascade,
  codigo text references beco_promocoes.codigos(codigo),
  moedas integer not null,
  pranchas integer not null,
  primary key (usuario, codigo)
);

alter table beco_promocoes.administradores enable row level security;
alter table beco_promocoes.codigos enable row level security;
alter table beco_promocoes.resgates enable row level security;

create or replace function public.beco_codigos_estado()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'admin', exists (
      select 1 from beco_promocoes.administradores where usuario = auth.uid()
    ),
    'moedas', coalesce(sum(moedas), 0),
    'pranchas', coalesce(sum(pranchas), 0)
  )
  from beco_promocoes.resgates where usuario = auth.uid();
$$;

create or replace function public.beco_codigo_criar(p_codigo text, p_moedas integer, p_pranchas integer)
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
     or p_moedas + p_pranchas = 0 then
    return 'invalido';
  end if;

  insert into beco_promocoes.codigos (codigo, moedas, pranchas)
    values (chave, p_moedas, p_pranchas) on conflict do nothing;
  if not found then
    return 'ja_existe';
  end if;
  return 'criado';
end;
$$;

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

  insert into beco_promocoes.resgates (usuario, codigo, moedas, pranchas)
    values (jogador, premio.codigo, premio.moedas, premio.pranchas) on conflict do nothing;
  situacao := case when found then 'resgatado' else 'ja_resgatado' end;
  return public.beco_codigos_estado() || pg_catalog.jsonb_build_object(
    'status', situacao, 'premio_moedas', premio.moedas, 'premio_pranchas', premio.pranchas
  );
end;
$$;

revoke all on function public.beco_codigos_estado() from public, anon, authenticated;
revoke all on function public.beco_codigo_criar(text, integer, integer) from public, anon, authenticated;
revoke all on function public.beco_codigo_resgatar(text) from public, anon, authenticated;
grant execute on function public.beco_codigos_estado() to authenticated;
grant execute on function public.beco_codigo_criar(text, integer, integer) to authenticated;
grant execute on function public.beco_codigo_resgatar(text) to authenticated;

insert into beco_promocoes.codigos (codigo, moedas, pranchas) values ('BECO100', 100, 0)
  on conflict do nothing;

commit;
