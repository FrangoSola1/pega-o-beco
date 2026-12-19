begin;

create schema if not exists beco_ranking;
revoke all on schema beco_ranking from public, anon, authenticated;

-- Um único bilhete ativo por conta, inclusive entre abas e aparelhos.
create table beco_ranking.corridas (
  jogador uuid primary key references auth.users(id) on delete cascade,
  bilhete uuid not null,
  aberta_em timestamptz not null,
  conferida_em timestamptz not null,
  ativos numeric(6,1) not null default 0,
  distancia integer not null default 0,
  resultado numeric(6,1)
);

create table beco_ranking.recordes (
  jogador uuid primary key references auth.users(id) on delete cascade,
  segundos numeric(6,1) not null check (segundos between 5 and 36000),
  registrado_em timestamptz not null
);

create index beco_recordes_posicao on beco_ranking.recordes
  (segundos desc, registrado_em, jogador);

alter table beco_ranking.corridas enable row level security;
alter table beco_ranking.recordes enable row level security;
revoke all on all tables in schema beco_ranking from public, anon, authenticated;

create function public.beco_corrida_abrir() returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_jogador uuid := auth.uid();
  v_agora timestamptz := clock_timestamp();
  v_bilhete uuid;
begin
  if not exists (
    select 1 from auth.users
    where id = v_jogador and email ~ '^[a-z0-9_]{3,12}@jogador\.pegaobeco\.app$'
  ) then return null; end if;

  insert into beco_ranking.corridas as c (jogador, bilhete, aberta_em, conferida_em)
  values (v_jogador, gen_random_uuid(), v_agora, v_agora)
  on conflict (jogador) do update set
    bilhete = excluded.bilhete, aberta_em = v_agora, conferida_em = v_agora,
    ativos = 0, distancia = 0, resultado = null
  where c.aberta_em <= v_agora - interval '1 second'
  returning bilhete into v_bilhete;
  return v_bilhete;
end;
$$;

create function public.beco_corrida_registrar(
  p_corrida uuid, p_ativos numeric, p_dist integer, p_sem_moeda numeric default null
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_jogador uuid := auth.uid();
  v_corrida beco_ranking.corridas%rowtype;
  v_agora timestamptz;
  v_delta numeric;
begin
  if p_ativos is null or p_dist is null or p_ativos not between 0 and 36000
      or p_ativos <> trunc(p_ativos, 1)
      or p_dist not between p_ativos * 17 - 2 and p_ativos * 40 + 4
      or (p_sem_moeda is not null and (
        p_sem_moeda not between 5 and p_ativos or p_sem_moeda <> trunc(p_sem_moeda, 1)
      )) then return 'invalida'; end if;

  select * into v_corrida from beco_ranking.corridas
  where jogador = v_jogador and bilhete = p_corrida for update;
  if not found then return 'invalida'; end if;

  -- Uma retransmissão idêntica é segura quando a resposta anterior se perdeu.
  if v_corrida.resultado is not null then
    if p_sem_moeda = v_corrida.resultado and p_ativos = v_corrida.ativos
        and p_dist = v_corrida.distancia then return 'ok'; end if;
    return 'invalida';
  end if;
  if p_sem_moeda is null and p_ativos = v_corrida.ativos
      and p_dist = v_corrida.distancia and p_ativos > 0 then return 'ok'; end if;

  v_agora := clock_timestamp();
  v_delta := p_ativos - v_corrida.ativos;
  if v_agora > v_corrida.aberta_em + interval '12 hours'
      or p_ativos > extract(epoch from v_agora - v_corrida.aberta_em) + 8
      or v_delta not between 0 and 35
      or v_delta > extract(epoch from v_agora - v_corrida.conferida_em) + 8
      or p_dist - v_corrida.distancia not between v_delta * 17 - 4 and v_delta * 40 + 6
      or (p_sem_moeda is null and v_delta < 8) then return 'invalida'; end if;

  update beco_ranking.corridas set
    ativos = p_ativos, distancia = p_dist, conferida_em = v_agora, resultado = p_sem_moeda
  where jogador = v_jogador;

  if p_sem_moeda is not null then
    insert into beco_ranking.recordes as r (jogador, segundos, registrado_em)
    values (v_jogador, p_sem_moeda, v_agora)
    on conflict (jogador) do update
      set segundos = excluded.segundos, registrado_em = excluded.registrado_em
      where excluded.segundos > r.segundos;
  end if;
  return 'ok';
end;
$$;

create function public.beco_ranking_lista() returns table (n text, m numeric)
language sql stable security definer set search_path = ''
as $$
  select split_part(u.email, '@', 1), r.segundos
  from beco_ranking.recordes r
  join auth.users u on u.id = r.jogador
  where u.email ~ '^[a-z0-9_]{3,12}@jogador\.pegaobeco\.app$'
  order by r.segundos desc, r.registrado_em, r.jogador
  limit 20;
$$;

revoke all on function public.beco_corrida_abrir(),
  public.beco_corrida_registrar(uuid, numeric, integer, numeric),
  public.beco_ranking_lista() from public, anon, authenticated;
grant execute on function public.beco_corrida_abrir(),
  public.beco_corrida_registrar(uuid, numeric, integer, numeric) to authenticated;
grant execute on function public.beco_ranking_lista() to anon, authenticated;

-- Preserva a tabela anterior para consulta e fecha as rotas de gravação antigas.
do $$
declare
  v_colunas text;
  v_funcao regprocedure;
begin
  if to_regclass('public.ranking') is not null then
    revoke insert, update, delete, truncate on public.ranking from public, anon, authenticated;
    select string_agg(quote_ident(attname), ', ') into v_colunas
    from pg_catalog.pg_attribute
    where attrelid = 'public.ranking'::regclass and attnum > 0 and not attisdropped;
    if v_colunas is not null then
      execute format('revoke insert (%1$s), update (%1$s) on public.ranking from public, anon, authenticated', v_colunas);
    end if;
  end if;
  for v_funcao in
    select p.oid::regprocedure from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('inicia_corrida', 'envia_tempo')
      and p.prokind = 'f'
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', v_funcao);
  end loop;
end;
$$;

notify pgrst, 'reload schema';
commit;
